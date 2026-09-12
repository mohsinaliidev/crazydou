import { gsap, ScrollTrigger, prefersReducedMotion } from "./gsap";

/**
 * Hero intro timeline — badge → headline lines → description → CTAs.
 * Targets stable class hooks (.hero-badge/.hero-line/.hero-description/
 * .hero-cta) rather than refs so the calling component's JSX stays plain
 * markup; call from useGSAP with `scope` set to the section's ref.
 */
export function heroIntro(scope: HTMLElement) {
  const reduced = prefersReducedMotion();
  const d = reduced ? 0.01 : undefined;

  return gsap
    .timeline({ defaults: { ease: "power3.out" } })
    .from(scope.querySelectorAll(".hero-badge"), { y: 16, opacity: 0, duration: d ?? 0.5 })
    .from(
      scope.querySelectorAll(".hero-line"),
      { y: 32, opacity: 0, duration: d ?? 0.75, stagger: reduced ? 0 : 0.16 },
      reduced ? undefined : "-=0.25",
    )
    .from(
      scope.querySelectorAll(".hero-description"),
      { y: 16, opacity: 0, duration: d ?? 0.5 },
      reduced ? undefined : "-=0.35",
    )
    .from(
      scope.querySelectorAll(".hero-cta"),
      { y: 16, opacity: 0, duration: d ?? 0.5 },
      reduced ? undefined : "-=0.3",
    );
}

/**
 * Scroll-triggered stagger reveal for a grid of cards — the
 * ".feature-card" pattern. Fires once as `selector` elements (within
 * `scope`) enter the viewport.
 */
export function scrollRevealCards(scope: HTMLElement, selector: string) {
  const targets = scope.querySelectorAll(selector);
  if (targets.length === 0) return;
  const reduced = prefersReducedMotion();

  gsap.from(targets, {
    scrollTrigger: { trigger: scope, start: "top 80%", once: true },
    y: reduced ? 0 : 36,
    opacity: 0,
    duration: reduced ? 0.01 : 0.7,
    stagger: reduced ? 0 : 0.15,
    ease: "power3.out",
  });
}

/**
 * A glowing signal traveling a sequence of connector elements in order —
 * the "mapping" flow animation. Each `selector` match gets a small dot
 * appended once, animated top 0%→100% of its own connector, looping with
 * a stagger so the whole chain reads as one continuous signal.
 */
const SIGNAL_DOT_CLASS = "gsap-signal-dot";

export function animateSignalPath(scope: HTMLElement, selector: string, staggerSeconds = 0.35) {
  const connectors = Array.from(scope.querySelectorAll<HTMLElement>(selector));
  if (connectors.length === 0) return;

  // Idempotent: a fast-refresh / effect re-run (React dev double-invoke)
  // must not accumulate a second dot per connector.
  scope.querySelectorAll(`.${SIGNAL_DOT_CLASS}`).forEach((el) => el.remove());

  const reduced = prefersReducedMotion();
  if (reduced) return;

  const dots = connectors.map((connector) => {
    const dot = document.createElement("span");
    dot.className = `${SIGNAL_DOT_CLASS} pointer-events-none absolute left-1/2 top-0 size-1.5 -translate-x-1/2 rounded-full bg-accent-blue shadow-[0_0_6px_1px_rgba(56,189,248,0.8)]`;
    connector.style.position = connector.style.position || "relative";
    connector.appendChild(dot);
    return dot;
  });

  const tl = gsap.timeline({ repeat: -1 });
  dots.forEach((dot, index) => {
    tl.fromTo(
      dot,
      { top: "0%", opacity: 0 },
      { top: "100%", opacity: 1, duration: 0.5, ease: "power1.inOut" },
      index * staggerSeconds,
    ).to(dot, { opacity: 0, duration: 0.15 }, index * staggerSeconds + 0.4);
  });

  return {
    timeline: tl,
    /** Kills the timeline and removes the injected dot elements. */
    cleanup: () => {
      tl.kill();
      dots.forEach((dot) => dot.remove());
    },
  };
}

export { ScrollTrigger };
