/**
 * Turns a token stream into speakable chunks. The first chunk is cut eagerly
 * (short and early) so audio starts as soon as possible; later ones follow
 * sentence boundaries so the prosody stays natural.
 */
export class SentenceSplitter {
  private buffer = "";
  private emittedAny = false;

  constructor(private readonly emit: (sentence: string) => void) {}

  push(delta: string): void {
    this.buffer += delta;
    this.drain(false);
  }

  flush(): void {
    this.drain(true);
  }

  private drain(final: boolean): void {
    for (;;) {
      const boundary = this.findBoundary(final);
      if (boundary === -1) break;
      const sentence = this.buffer.slice(0, boundary).trim();
      this.buffer = this.buffer.slice(boundary);
      if (sentence) {
        this.emit(sentence);
        this.emittedAny = true;
      }
    }
  }

  private findBoundary(final: boolean): number {
    if (final) return this.buffer.trim() ? this.buffer.length : -1;

    const strongEnd = /[.!?…]+["')\]]*(\s|$)|\n/g;
    const minLength = this.emittedAny ? 24 : 12;
    let match: RegExpExecArray | null;
    while ((match = strongEnd.exec(this.buffer))) {
      const end = match.index + match[0].length;
      // Only cut once we've *seen* the whitespace after the mark, so "3.5" or "e.g." aren't split mid-token.
      if (end >= minLength && /\s$/.test(match[0])) return end;
    }

    // A very long run with no sentence end: fall back to a clause break.
    if (this.buffer.length > 180) {
      const comma = this.buffer.lastIndexOf(", ");
      if (comma > 60) return comma + 2;
    }
    return -1;
  }
}
