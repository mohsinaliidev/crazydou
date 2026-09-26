import { encodeWav } from "./wav";

/**
 * Hands-free microphone capture with voice-activity detection: it decides on
 * its own when you start and stop talking, so voice mode needs no push-to-talk.
 * Pure Web Audio (an AudioWorklet feeding an energy detector with an adaptive
 * noise floor) — no third-party model, works offline of any cloud.
 */

const WORKLET_SOURCE = `
class Capture extends AudioWorkletProcessor {
  process(inputs) {
    const channel = inputs[0] && inputs[0][0];
    if (channel) this.port.postMessage(channel.slice(0));
    return true;
  }
}
registerProcessor("capture", Capture);
`;

const BLOCK_SAMPLES = 1024; // ~21ms at 48kHz
const PRE_ROLL_MS = 400; // audio kept from *before* speech was detected, so the first syllable isn't clipped
const START_MS = 120; // sustained energy needed to call it speech
const BARGE_IN_START_MS = 260; // stricter while the assistant is talking — its own voice leaks into the mic
const MIN_UTTERANCE_MS = 350;
const MAX_UTTERANCE_MS = 30_000;

export interface MicVadCallbacks {
  onSpeechStart: () => void;
  onSpeechEnd: (wav: Blob) => void;
  onLevel: (level: number) => void;
}

export class MicVad {
  private ctx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private node: AudioWorkletNode | null = null;

  private pending: Float32Array[] = [];
  private pendingLength = 0;
  private preRoll: Float32Array[] = [];
  private utterance: Float32Array[] = [];

  private noiseFloor = 0.004;
  private speaking = false;
  private aboveMs = 0;
  private silenceMs = 0;
  private speechMs = 0;

  muted = false;
  /** Set true while the assistant is audibly speaking to raise the bar for barge-in. */
  assistantSpeaking = false;
  endSilenceMs = 900;

  constructor(private readonly callbacks: MicVadCallbacks) {}

  async start(): Promise<void> {
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
    });
    this.ctx = new AudioContext();
    if (this.ctx.state === "suspended") await this.ctx.resume();

    const url = URL.createObjectURL(new Blob([WORKLET_SOURCE], { type: "application/javascript" }));
    try {
      await this.ctx.audioWorklet.addModule(url);
    } finally {
      URL.revokeObjectURL(url);
    }

    const source = this.ctx.createMediaStreamSource(this.stream);
    this.node = new AudioWorkletNode(this.ctx, "capture");
    this.node.port.onmessage = (e: MessageEvent<Float32Array>) => this.onFrames(e.data);

    // A silent sink keeps the worklet in the rendering graph on every browser.
    const sink = this.ctx.createGain();
    sink.gain.value = 0;
    source.connect(this.node);
    this.node.connect(sink);
    sink.connect(this.ctx.destination);
  }

  stop(): void {
    this.node?.port.close();
    this.node?.disconnect();
    this.stream?.getTracks().forEach((t) => t.stop());
    void this.ctx?.close();
    this.node = null;
    this.stream = null;
    this.ctx = null;
    this.reset();
  }

  private reset(): void {
    this.pending = [];
    this.pendingLength = 0;
    this.preRoll = [];
    this.utterance = [];
    this.speaking = false;
    this.aboveMs = 0;
    this.silenceMs = 0;
    this.speechMs = 0;
  }

  private onFrames(frame: Float32Array): void {
    this.pending.push(frame);
    this.pendingLength += frame.length;
    if (this.pendingLength < BLOCK_SAMPLES) return;

    const block = new Float32Array(this.pendingLength);
    let offset = 0;
    for (const f of this.pending) {
      block.set(f, offset);
      offset += f.length;
    }
    this.pending = [];
    this.pendingLength = 0;
    this.processBlock(block);
  }

  private processBlock(block: Float32Array): void {
    const sampleRate = this.ctx?.sampleRate ?? 48000;
    const blockMs = (block.length / sampleRate) * 1000;

    let sum = 0;
    for (let i = 0; i < block.length; i++) sum += block[i] * block[i];
    const rms = Math.sqrt(sum / block.length);
    this.callbacks.onLevel(this.muted ? 0 : rms);
    if (this.muted) return;

    const bar = this.assistantSpeaking ? Math.max(0.035, this.noiseFloor * 6) : Math.max(0.016, this.noiseFloor * 4);
    const loud = rms > bar;
    const startMs = this.assistantSpeaking ? BARGE_IN_START_MS : START_MS;

    if (!this.speaking) {
      // Track the room's noise floor only while nothing is being said.
      if (!loud) this.noiseFloor = this.noiseFloor * 0.98 + rms * 0.02;

      this.preRoll.push(block);
      let preRollMs = this.preRoll.length * blockMs;
      while (preRollMs > PRE_ROLL_MS && this.preRoll.length > 1) {
        this.preRoll.shift();
        preRollMs -= blockMs;
      }

      this.aboveMs = loud ? this.aboveMs + blockMs : 0;
      if (this.aboveMs >= startMs) {
        this.speaking = true;
        this.utterance = [...this.preRoll];
        this.preRoll = [];
        this.silenceMs = 0;
        this.speechMs = this.aboveMs;
        this.callbacks.onSpeechStart();
      }
      return;
    }

    this.utterance.push(block);
    this.speechMs += blockMs;
    // Hysteresis: dipping just under the bar mid-word shouldn't end the utterance.
    this.silenceMs = rms > bar * 0.6 ? 0 : this.silenceMs + blockMs;

    if (this.silenceMs >= this.endSilenceMs || this.speechMs >= MAX_UTTERANCE_MS) this.finishUtterance(sampleRate);
  }

  private finishUtterance(sampleRate: number): void {
    const voicedMs = this.speechMs - this.silenceMs;
    const chunks = this.utterance;
    this.utterance = [];
    this.speaking = false;
    this.aboveMs = 0;
    this.silenceMs = 0;
    this.speechMs = 0;

    if (voicedMs < MIN_UTTERANCE_MS) return; // a cough or a click, not a sentence

    const total = chunks.reduce((n, c) => n + c.length, 0);
    const samples = new Float32Array(total);
    let offset = 0;
    for (const c of chunks) {
      samples.set(c, offset);
      offset += c.length;
    }
    this.callbacks.onSpeechEnd(encodeWav(samples, sampleRate));
  }
}
