import { chatApi } from "../api/client";

/**
 * Plays text as speech sentence by sentence. Each sentence is synthesized
 * (real Piper TTS) sequentially in the background while the previous one is
 * playing, so the assistant starts talking after the *first* sentence is
 * ready instead of after the whole reply — the difference between a
 * conversation and a voicemail.
 */
export class SpeechPlayer {
  private ctx: AudioContext;
  private analyser: AnalyserNode;
  private levelBuffer: Uint8Array<ArrayBuffer>;

  private fetchChain: Promise<unknown> = Promise.resolve();
  private queue: Promise<AudioBuffer | null>[] = [];
  private playing = false;
  private current: AudioBufferSourceNode | null = null;
  private generation = 0; // bumped on stop() so late-arriving audio from a cancelled reply is dropped
  private idleWaiters: (() => void)[] = [];
  private controller = new AbortController();

  onPlaybackChange?: (active: boolean) => void;

  constructor() {
    this.ctx = new AudioContext();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.levelBuffer = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
    this.analyser.connect(this.ctx.destination);
  }

  /** Must be called from a user gesture at least once so browsers allow audio. */
  async unlock(): Promise<void> {
    if (this.ctx.state === "suspended") await this.ctx.resume();
  }

  enqueue(text: string): void {
    const trimmed = text.trim();
    if (!trimmed) return;
    const generation = this.generation;

    const buffer = new Promise<AudioBuffer | null>((resolve) => {
      this.fetchChain = this.fetchChain.then(async () => {
        if (generation !== this.generation) return resolve(null);
        try {
          const bytes = await chatApi.speakBytes(trimmed, this.controller.signal);
          resolve(bytes && generation === this.generation ? await this.ctx.decodeAudioData(bytes) : null);
        } catch {
          resolve(null);
        }
      });
    });

    this.queue.push(buffer);
    void this.pump();
  }

  private async pump(): Promise<void> {
    if (this.playing) return;
    this.playing = true;

    while (this.queue.length > 0) {
      const generation = this.generation;
      const audio = await this.queue.shift()!;
      if (!audio || generation !== this.generation) continue;

      this.onPlaybackChange?.(true);
      await new Promise<void>((resolve) => {
        const source = this.ctx.createBufferSource();
        source.buffer = audio;
        source.connect(this.analyser);
        source.onended = () => resolve();
        this.current = source;
        source.start();
      });
      this.current = null;
    }

    this.playing = false;
    this.onPlaybackChange?.(false);
    this.idleWaiters.splice(0).forEach((resolve) => resolve());
  }

  /** True while audio is playing or still being synthesized. */
  get active(): boolean {
    return this.playing || this.queue.length > 0;
  }

  whenIdle(): Promise<void> {
    return this.active ? new Promise((resolve) => this.idleWaiters.push(resolve)) : Promise.resolve();
  }

  /** Current output loudness, 0..1 — drives the orb while the assistant talks. */
  level(): number {
    this.analyser.getByteTimeDomainData(this.levelBuffer);
    let peak = 0;
    for (const v of this.levelBuffer) peak = Math.max(peak, Math.abs(v - 128));
    return peak / 128;
  }

  stop(): void {
    this.generation++;
    this.controller.abort();
    this.controller = new AbortController();
    this.queue = [];
    this.fetchChain = Promise.resolve();
    try {
      this.current?.stop();
    } catch {
      /* already stopped */
    }
  }

  close(): void {
    this.stop();
    void this.ctx.close();
  }
}
