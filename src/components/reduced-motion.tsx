"use client";

import { MotionConfig } from "framer-motion";

/** Framer Motion ignores prefers-reduced-motion by default: this makes every animation respect it. */
export function ReducedMotion({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
