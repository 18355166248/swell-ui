import type { MotionProps, Transition } from "motion/react";

export const spring = {
  type: "spring",
  stiffness: 420,
  damping: 30,
  mass: 0.85,
} satisfies Transition;

export const press = {
  whileHover: { scale: 1.012, y: -1 },
  whileTap: { scale: 0.977, y: 1.5 },
  transition: { type: "spring", stiffness: 540, damping: 26, mass: 0.6 },
} satisfies MotionProps;

export const easeOut = {
  type: "tween",
  duration: 0.18,
  ease: [0.22, 1, 0.36, 1],
} satisfies Transition;
