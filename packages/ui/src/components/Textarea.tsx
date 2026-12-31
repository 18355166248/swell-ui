import { useFieldControl } from "./admin/FieldContext.js";
import { motion, type AnimationOptions } from "motion/react";
import type { ComponentProps } from "react";
import { useMotionPreference } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";

const sizes = {
  xs: "swell:px-2 swell:py-1 swell:text-xs",
  sm: "swell:px-2 swell:py-1.5 swell:text-xs",
  md: "swell:px-3 swell:py-2 swell:text-sm",
  lg: "swell:px-4 swell:py-3 swell:text-base",
};
export type TextareaProps = ComponentProps<"textarea"> & {
  error?: boolean;
  size?: keyof typeof sizes;
};
export function Textarea({
  size = "md",
  error,
  className,
  rows = 3,
  ...props
}: TextareaProps) {
  const { controlProps, invalid } = useFieldControl(props, error);
  const reduced = useMotionPreference();
  const transition = {
    duration: reduced ? 0 : 0.26,
    reduceMotion: reduced,
  } satisfies AnimationOptions;
  return (
    <motion.span
      className="sw-textarea swell:block swell:min-w-0"
      initial={false}
      animate={{ x: error && !reduced ? [0, -3, 3, -2, 1, 0] : 0 }}
      transition={transition}
    >
      <textarea
        {...props}
        {...controlProps}
        rows={rows}
        data-size={size}
        className={cn(
          "sw-control swell:block swell:w-full swell:cursor-text swell:resize-y swell:rounded-sw-control swell:border swell:bg-sw-surface swell:text-sw-ink swell:transition-colors swell:placeholder:text-sw-muted swell:focus:outline-solid swell:focus:outline-2 swell:focus:outline-offset-2 swell:focus:outline-sw-accent",
          sizes[size],
          invalid
            ? "swell:border-sw-danger"
            : "swell:border-sw-line swell:focus:border-sw-accent",
          className,
        )}
      />
    </motion.span>
  );
}
