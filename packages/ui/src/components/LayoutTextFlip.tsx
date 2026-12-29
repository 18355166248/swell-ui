import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { easeOut, spring } from "../motion/presets.js";
import { useMotionPreference as useReducedMotion } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";

export type LayoutTextFlipProps = {
  words: readonly string[];
  /** 轮播间隔，单位为毫秒。 */
  interval?: number;
  className?: string;
};

export function LayoutTextFlip({
  words,
  interval = 2400,
  className,
}: LayoutTextFlipProps) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const count = words.length;
  useEffect(() => {
    if (reduced || count < 2 || interval <= 0) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), interval);
    return () => clearInterval(timer);
  }, [count, interval, reduced]);

  if (!count) return null;
  const word = words[index % count];
  if (reduced || count === 1) return <span className={className}>{word}</span>;
  return (
    <motion.span
      layout
      transition={spring}
      className={cn(
        "swell:relative swell:inline-flex swell:overflow-hidden swell:align-bottom swell:whitespace-nowrap",
        className,
      )}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={word}
          layout="position"
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ ...spring, opacity: easeOut }}
        >
          {word}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}
