import { motion, useMotionValue, useTransform } from "motion/react";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useMotionPreference as useReducedMotion } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";

export type TracingBeamProps = {
  className?: string;
  children: ReactNode;
};

export function TracingBeam({ className, children }: TracingBeamProps) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const progress = useMotionValue(0);
  const top = useTransform(progress, (p) => `${p * 100}%`);
  useLayoutEffect(() => {
    const node = root.current;
    if (!node || reduced) return;
    // 以视口中心为阅读位置，贴近页面首尾时用实际可滚动范围收束。
    const measure = () => {
      const { top, height } = node.getBoundingClientRect();
      const start = window.scrollY + top - window.innerHeight / 2;
      const limit = document.documentElement.scrollHeight - window.innerHeight;
      const from = Math.max(0, start);
      const to = Math.min(limit, start + height);
      const value =
        to > from
          ? (window.scrollY - from) / (to - from)
          : (window.scrollY - start) / Math.max(1, height);
      progress.set(Math.min(1, Math.max(0, value)));
    };
    measure();
    const observer =
      typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    observer?.observe(node);
    window.addEventListener("scroll", measure, {
      passive: true,
      capture: true,
    });
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
    };
  }, [progress, reduced]);

  return (
    <div className={cn("swell:relative swell:pl-6", className)} ref={root}>
      <div
        aria-hidden="true"
        className="swell:pointer-events-none swell:absolute swell:inset-y-0 swell:left-1 swell:w-0.5 swell:bg-sw-line swell:text-sw-accent"
      >
        <motion.div
          className="swell:h-full swell:origin-top swell:bg-current"
          style={{ scaleY: reduced ? 1 : progress }}
        />
        <motion.div
          className="swell:absolute swell:left-1/2 swell:size-2.5 swell:-translate-1/2 swell:rounded-full swell:bg-current swell:shadow-[0_0_12px_currentColor]"
          style={{ top: reduced ? "100%" : top }}
        />
      </div>
      {children}
    </div>
  );
}
