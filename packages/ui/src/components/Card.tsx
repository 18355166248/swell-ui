import { cva, type VariantProps } from "class-variance-authority";
import { motion, type HTMLMotionProps } from "motion/react";
import { spring } from "../motion/presets";
import { cn } from "../utils/cn";

const cardStyles = cva(
  "sw-box rounded-sw-panel border border-sw-line p-5 text-sw-ink",
  {
    variants: {
      variant: {
        default: "bg-sw-surface",
        elevated: "bg-sw-surface shadow-sw-raised",
        glass: "bg-sw-surface/65 backdrop-blur-lg",
        interactive:
          "bg-sw-surface transition-shadow hover:shadow-sw-raised focus-within:shadow-sw-raised",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export type CardProps = HTMLMotionProps<"div"> &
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
