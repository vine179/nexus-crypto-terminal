"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import type { NumberFormat } from "@/lib/types";
import { cn, formatValue } from "@/lib/utils";

interface AnimatedNumberProps {
  value: number;
  format?: NumberFormat;
  digits?: number;
  duration?: number;
  className?: string;
}

/**
 * Counts up when scrolled into view and re-animates when the value changes.
 * Screen readers receive the final value immediately.
 */
export function AnimatedNumber({
  value,
  format = "number",
  digits = 2,
  duration = 1100,
  className,
}: AnimatedNumberProps) {
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const [display, setDisplay] = useState(0);
  const previousRef = useRef(0);

  useEffect(() => {
    if (reduce) {
      setDisplay(value);
      previousRef.current = value;
      return;
    }
    if (!inView) return;
    const from = previousRef.current;
    const delta = value - from;
    if (Math.abs(delta) < 1e-9) {
      setDisplay(value);
      return;
    }
    let raf = 0;
    let startTime: number | null = null;
    const step = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const progress = Math.min(1, (timestamp - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplay(from + delta * eased);
      if (progress < 1) {
        raf = requestAnimationFrame(step);
      } else {
        previousRef.current = value;
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, inView, reduce, duration]);

  return (
    <span ref={ref} className={cn("tabular", className)}>
      <span className="sr-only">{formatValue(value, format, digits)}</span>
      <span aria-hidden="true">{formatValue(display, format, digits)}</span>
    </span>
  );
}
