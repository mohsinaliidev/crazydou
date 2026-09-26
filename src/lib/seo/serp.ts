/**
 * Approximates how wide Google renders a title/description, since Google
 * truncates by pixels, not characters. Widths are Arial's advance widths (per
 * 1000 em) — Google's SERP font is close enough that the estimate lands within
 * a few pixels for typical titles.
 */
const ARIAL_WIDTHS: Record<string, number> = {
  " ": 278, "!": 278, '"': 355, "#": 556, $: 556, "%": 889, "&": 667, "'": 191, "(": 333, ")": 333, "*": 389, "+": 584, ",": 278, "-": 333, ".": 278, "/": 278,
  ":": 278, ";": 278, "<": 584, "=": 584, ">": 584, "?": 556, "@": 1015, "|": 260, "—": 1000, "–": 556, "’": 222, "“": 333, "”": 333, "·": 278, "•": 350,
  a: 556, b: 556, c: 500, d: 556, e: 556, f: 278, g: 556, h: 556, i: 222, j: 222, k: 500, l: 222, m: 833, n: 556, o: 556, p: 556, q: 556, r: 333, s: 500, t: 278, u: 556, v: 500, w: 722, x: 500, y: 500, z: 500,
  A: 667, B: 667, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722, I: 278, J: 500, K: 667, L: 556, M: 833, N: 722, O: 778, P: 667, Q: 778, R: 722, S: 667, T: 611, U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611,
};

export function textPixelWidth(text: string, fontSizePx: number): number {
  let units = 0;
  for (const ch of text) units += ARIAL_WIDTHS[ch] ?? (/\d/.test(ch) ? 556 : ch.charCodeAt(0) > 0x2e80 ? 1000 : 556);
  return Math.round((units * fontSizePx) / 1000);
}

/** Google shows ~580-600px of title at 20px. */
export const TITLE_MAX_PX = 580;
export const titlePixelWidth = (title: string) => textPixelWidth(title, 20);

export const TITLE_MIN_CHARS = 30;
export const TITLE_MAX_CHARS = 60;
export const DESCRIPTION_MIN_CHARS = 70;
export const DESCRIPTION_MAX_CHARS = 160;
