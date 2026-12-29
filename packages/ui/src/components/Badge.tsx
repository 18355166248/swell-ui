import type { ComponentProps } from "react";
import { cn } from "../utils/cn.js";
import { surfaceClass } from "./Layer.js";

const variants = {
  default: "swell:bg-sw-primary swell:text-sw-inverse",
  secondary: "swell:bg-sw-soft swell:text-sw-ink",
  outline: "swell:border-sw-line swell:text-sw-ink",
  destructive: "swell:bg-sw-danger swell:text-white",
  glass: surfaceClass("glass"),
};

export type BadgeProps = ComponentProps<"span"> & {
  variant?: keyof typeof variants;
  size?: "sm" | "md";
};
export function Badge({
  variant = "default",
  size = "md",
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      {...props}
      data-variant={variant}
      data-size={size}
      data-surface={variant === "glass" ? "glass" : undefined}
      className={cn(
        "sw-box sw-badge swell:inline-flex swell:items-center swell:gap-1 swell:rounded-full swell:border swell:font-medium swell:whitespace-nowrap",
        variants[variant],
        size === "sm"
          ? "swell:h-5 swell:px-1.5 swell:text-[11px]"
          : "swell:h-6 swell:px-2 swell:text-xs",
        className,
      )}
    />
  );
}
