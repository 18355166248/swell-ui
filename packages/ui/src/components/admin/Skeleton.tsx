import type { ComponentProps } from "react";
import { useMotionPreference } from "../../motion/useMotionPreference.js";
import { cn } from "../../utils/cn.js";

const shapes = {
  rectangle: "swell:h-20 swell:rounded-sw-control",
  circle: "swell:size-10 swell:rounded-full",
  text: "swell:h-3.5 swell:rounded",
};
export type SkeletonProps = ComponentProps<"div"> & {
  variant?: keyof typeof shapes;
};
export function Skeleton({
  variant = "rectangle",
  className,
  ...props
}: SkeletonProps) {
  const reduced = useMotionPreference();
  return (
    <div
      aria-hidden="true"
      {...props}
      data-variant={variant}
      className={cn(
        "sw-box sw-skeleton swell:bg-sw-soft",
        shapes[variant],
        !reduced && "swell:animate-pulse",
        className,
      )}
    />
  );
}
