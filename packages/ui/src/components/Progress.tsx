import { motion } from "motion/react";
import type { ComponentProps } from "react";
import { spring } from "../motion/presets.js";
import { useMotionPreference } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";

export type ProgressProps = Omit<ComponentProps<"div">, "children"> & {
  value?: number;
  indeterminate?: boolean;
  shimmer?: boolean;
};

export function Progress({
  value = 0,
  indeterminate = false,
  shimmer,
  className,
  ...props
}: ProgressProps) {
  const reduced = useMotionPreference();
  const percent = Number.isFinite(value)
    ? Math.min(100, Math.max(0, value))
    : 0;
  return (
    <div
      {...props}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={indeterminate ? undefined : percent}
      className={cn(
        "swell:h-2 swell:w-full swell:overflow-hidden swell:rounded-full swell:bg-sw-soft",
        className,
      )}
    >
      <motion.div
        key={indeterminate ? "pending" : "progress"}
        className={cn(
          "swell:relative swell:h-full swell:overflow-hidden swell:rounded-full swell:bg-sw-accent",
          indeterminate && "sw-pending swell:w-2/5",
          shimmer && "sw-progress-shine",
        )}
        initial={false}
        animate={indeterminate ? undefined : { width: percent + "%" }}
        transition={reduced ? { duration: 0 } : { ...spring, damping: 38 }}
      />
    </div>
  );
}
