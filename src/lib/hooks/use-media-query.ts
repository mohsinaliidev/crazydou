"use client";

import { useSyncExternalStore } from "react";

function subscribe(query: string) {
  return (onChange: () => void) => {
    const mql = window.matchMedia(query);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  };
}

/**
 * SSR-safe media query hook via useSyncExternalStore: the server (and the
 * client's first hydration pass) always sees `false`, then React swaps in
 * the real match right after — no effect/setState needed for the sync.
 */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    subscribe(query),
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Matches Tailwind's `lg` breakpoint — below this, the app uses mobile-adapted layouts. */
export function useIsMobile(): boolean {
  return useMediaQuery("(max-width: 1023px)");
}
