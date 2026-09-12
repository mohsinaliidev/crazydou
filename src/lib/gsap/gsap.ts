import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Central GSAP instance. Plugin registration must only happen client-side
 * (these plugins touch the DOM at import time) — guarded for Next.js's
 * server render pass. Every animated component imports gsap from here,
 * never from "gsap" directly, so registration always happens exactly once.
 */
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Check before every animation's duration/stagger. Deliberately NOT a
 * global timeScale(0) freeze — that would strand `.from()` animations at
 * their invisible starting state forever instead of landing on the
 * intended final, visible state. Each caller should branch its own
 * duration/stagger to ~0 when this is true, matching the CSS reduced-
 * motion contract already used across the app.
 */
export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export { gsap, ScrollTrigger };
