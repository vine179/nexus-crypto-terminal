"use client";

import { motion, useReducedMotion, useScroll } from "framer-motion";

/** Thin reading-progress bar that tracks page scroll. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[95] h-[2px] origin-left bg-gradient-to-r from-primary via-secondary to-primary"
      style={{ scaleX: scrollYProgress }}
    />
  );
}
