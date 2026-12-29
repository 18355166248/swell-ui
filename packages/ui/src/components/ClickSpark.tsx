import { motion } from "motion/react";
import { useState, type PropsWithChildren } from "react";
import { cn } from "../utils/cn.js";

export type ClickSparkProps = PropsWithChildren<{
  className?: string;
  color?: string;
  radius?: number;
}>;

export function ClickSpark({
  children,
  className,
  color = "var(--sw-accent)",
  radius = 38,
}: ClickSparkProps) {
  const [burst, setBurst] = useState<{ x: number; y: number; id: number }>();
  return (
    <span
      className={cn("swell:relative swell:inline-flex", className)}
      onClick={(event) => {
        if (
          event.defaultPrevented ||
          window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
        )
          return;
        const box = event.currentTarget.getBoundingClientRect();
        // 键盘触发的 click 没有指针坐标，从控件中心播放。
        setBurst({
          x: event.detail ? event.clientX - box.left : box.width / 2,
          y: event.detail ? event.clientY - box.top : box.height / 2,
          id: event.timeStamp,
        });
      }}
    >
      {children}
      {burst && (
        <span
          key={burst.id}
          aria-hidden="true"
          className="sw-sparks"
          style={{ left: burst.x, top: burst.y, color }}
        >
          {Array.from({ length: 10 }, (_, i) => {
            const angle = (i * Math.PI) / 5;
            return (
              <motion.span
                key={i}
                initial={{ rotate: i * 36, opacity: 1, scale: 0.6 }}
                animate={{
                  x: radius * Math.cos(angle),
                  y: radius * Math.sin(angle),
                  scale: [0.6, 1, 0],
                  opacity: [1, 1, 0],
                }}
                transition={{ duration: 0.42, ease: [0.15, 0.72, 0.3, 1] }}
                onAnimationComplete={
                  i === 0
                    ? () =>
                        setBurst((current) =>
                          current === burst ? undefined : current,
                        )
                    : undefined
                }
              />
            );
          })}
        </span>
      )}
    </span>
  );
}
