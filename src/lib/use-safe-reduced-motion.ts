"use client";

import { useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";

const noop = () => () => {};

/**
 * Like useReducedMotion, but false on the server and during hydration, then the real value.
 * Use it when the preference changes which elements are rendered: the server cannot know it, so
 * reading it during hydration produces different HTML on server and client (React error 418).
 */
export function useSafeReducedMotion() {
  const reduce = useReducedMotion();
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  return hydrated && !!reduce;
}
