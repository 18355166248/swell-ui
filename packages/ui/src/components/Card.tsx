import { cva, type VariantProps } from "class-variance-authority";
import { motion } from "motion/react";
import { spring } from "../motion/presets.js";
import type { SwellElementProps } from "../motion/props.js";
import { cn } from "../utils/cn.js";

const cardStyles = cva(
  "sw-box swell:relative swell:rounded-sw-panel swell:border swell:border-sw-line swell:p-5 swell:text-sw-ink",
  {
    variants: {
      variant: {
        default: "swell:bg-sw-surface",
        elevated: "swell:bg-sw-surface swell:shadow-sw-raised",
        glass: "sw-glass swell:backdrop-blur-xl swell:backdrop-saturate-[1.8]",
        interactive:
          "sw-interactive swell:bg-sw-surface swell:hover:shadow-sw-raised swell:focus-within:shadow-sw-raised",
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
      whileHover={variant === "interactive" ? { y: -5 } : undefined}
      transition={spring}
      {...props}
      className={cn(cardStyles({ variant }), className)}
    />
  );
}
