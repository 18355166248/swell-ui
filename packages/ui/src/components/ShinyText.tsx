import type { ComponentProps } from "react";
import { cn } from "../utils/cn.js";

export type ShinyTextProps = ComponentProps<"span"> & {
  duration?: number;
  paused?: boolean;
};

export function ShinyText({
  duration = 3.6,
  paused,
  className,
  style,
  ...props
}: ShinyTextProps) {
  return (
    <span
      {...props}
      className={cn("sw-shiny-text", className)}
      style={{
        animationDuration: duration + "s",
        animationPlayState: paused ? "paused" : "running",
        ...style,
      }}
    />
  );
}
