import { MotionConfig } from "motion/react";
import type { PropsWithChildren } from "react";
import { MotionPreference } from "./useMotionPreference.js";

export type SwellMotionProviderProps = PropsWithChildren<{
  reducedMotion?: "user" | "always" | "never";
}>;

export function SwellMotionProvider({
  children,
  reducedMotion = "user",
}: SwellMotionProviderProps) {
  return (
    <MotionPreference.Provider value={reducedMotion}>
      <MotionConfig reducedMotion={reducedMotion}>{children}</MotionConfig>
    </MotionPreference.Provider>
  );
}
