import { cva, type VariantProps } from "class-variance-authority";
import { motion } from "motion/react";
import { spring } from "../motion/presets.js";
import type { SwellElementProps } from "../motion/props.js";
import { cn } from "../utils/cn.js";

const cardStyles = cva(
  "sw-box swell:rounded-sw-panel swell:border swell:border-sw-line swell:p-5 swell:text-sw-ink",
  {
    variants: {
      variant: {
        default: "swell:bg-sw-surface",
        elevated: "swell:bg-sw-surface swell:shadow-sw-raised",
        glass: "swell:bg-sw-surface/65 swell:backdrop-blur-lg",
        interactive:
          "swell:bg-sw-surface swell:transition-shadow swell:hover:shadow-sw-raised swell:focus-within:shadow-sw-raised",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export type CardProps = SwellElementProps<"div"> &
  VariantProps<typeof cardStyles>;

export function Card({ variant, className, ...props }: CardProps) {
  return (
    <motion.div
      whileHover={variant === "interactive" ? { y: -3 } : undefined}
      transition={spring}
      {...props}
      className={cn(cardStyles({ variant }), className)}
    />
  );
}
