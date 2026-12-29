import { MotionConfig } from "motion/react";
import type { PropsWithChildren } from "react";

export function SwellMotionProvider({ children }: PropsWithChildren) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
