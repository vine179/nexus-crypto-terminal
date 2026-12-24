"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  maxTilt?: number;
  glare?: boolean;
}

/**
 * Cursor-tracking 3D tilt with a soft glare. Automatically disabled for
 * touch devices, keyboard-only use and prefers-reduced-motion.
 */
export function TiltCard({
  children,
  className,
  innerClassName,
  maxTilt = 5,
  glare = true,
}: TiltCardProps) {
  const reduce = useReducedMotion() ?? false;
  const [enabled, setEnabled] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, x: 50, y: 50, active: false });
  const frameRef = useRef<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setEnabled(media.matches && !reduce);
    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [reduce]);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!enabled || event.pointerType === "touch" || !rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      setTilt({
        rx: (0.5 - py) * maxTilt * 2,
        ry: (px - 0.5) * maxTilt * 2,
        x: px * 100,
        y: py * 100,
        active: true,
      });
    });
  };

  const handlePointerLeave = () => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    setTilt((previous) => ({ ...previous, rx: 0, ry: 0, active: false }));
  };

  return (
    <div
      ref={rootRef}
      className={cn("[perspective:1200px]", className)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div
        className={cn(
          "relative h-full [transform-style:preserve-3d]",
          tilt.active ? "will-change-transform" : "",
          innerClassName,
        )}
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
          transition: tilt.active
            ? "transform 90ms linear"
            : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {children}
        {glare ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] transition-opacity duration-300"
            style={{
              opacity: tilt.active ? 1 : 0,
              background: `radial-gradient(420px circle at ${tilt.x}% ${tilt.y}%, hsl(var(--primary) / 0.16), transparent 48%)`,
            }}
          />
        ) : null}
      </div>
    </div>
  );
}
