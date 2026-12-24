import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "base" | "raised" | "subtle";
  hover?: boolean;
  corners?: boolean;
}

export const GlassPanel = forwardRef<HTMLDivElement, GlassPanelProps>(function GlassPanel(
  { className, variant = "base", hover = false, corners = false, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        variant === "base" && "glass-panel",
        variant === "raised" && "glass-raised",
        variant === "subtle" && "glass-subtle",
        hover && "panel-hover",
        corners && "hud-corners",
        "rounded-3xl",
        className,
      )}
      {...props}
    />
  );
});
