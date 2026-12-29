import { useEffect, useState, type RefObject } from "react";
import { useMotionPreference as useReducedMotion } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";

export type AnimatedBeamProps = {
  containerRef: RefObject<Element | null>;
  fromRef: RefObject<Element | null>;
  toRef: RefObject<Element | null>;
  direction?: "forward" | "reverse" | "both";
  curvature?: number;
  duration?: number;
  className?: string;
};

export function AnimatedBeam({
  containerRef,
  fromRef,
  toRef,
  direction = "forward",
  curvature = 32,
  duration = 2.4,
  className,
}: AnimatedBeamProps) {
  const reduced = useReducedMotion();
  const [path, setPath] = useState("");
  // 子组件布局阶段父容器和后续兄弟的 ref 还未挂载。
  useEffect(() => {
    const container = containerRef.current;
    const from = fromRef.current;
    const to = toRef.current;
    if (!container || !from || !to) return;
    const measure = () => {
      const box = container.getBoundingClientRect();
      const a = from.getBoundingClientRect();
      const b = to.getBoundingClientRect();
      // 绝对定位的 SVG 原点在容器边框以内。
      const left = box.left + container.clientLeft;
      const top = box.top + container.clientTop;
      const x1 = a.left + a.width / 2 - left;
      const x2 = b.left + b.width / 2 - left;
      const y1 = a.top + a.height / 2 - top;
      const y2 = b.top + b.height / 2 - top;
      setPath(
        `M ${x1} ${y1} Q ${(x1 + x2) / 2} ${(y1 + y2) / 2 - curvature} ${x2} ${y2}`,
      );
    };
    measure();
    const observer =
      typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    for (const target of [container, from, to]) observer?.observe(target);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [containerRef, fromRef, toRef, curvature]);

  return (
    <svg
      aria-hidden="true"
      className={cn(
        "swell:pointer-events-none swell:absolute swell:inset-0 swell:h-full swell:w-full swell:overflow-visible swell:text-sw-accent",
        className,
      )}
      fill="none"
      strokeLinecap="round"
    >
      {path && (
        <>
          <path
            d={path}
            stroke="currentColor"
            opacity={reduced ? 0.65 : 0.24}
            strokeWidth="1.5"
          />
          {!reduced &&
            (direction === "both" ? ["forward", "reverse"] : [direction]).map(
              (flow) => (
                <g key={flow} stroke="currentColor">
                  {[0.15, 0.1, 0.06].map((length, i) => (
                    <path
                      key={length}
                      d={path}
                      pathLength="1"
                      strokeDasharray={`${length} 1.2`}
                      strokeWidth={[7, 4, 2][i]}
                      opacity={[0.12, 0.35, 1][i]}
                    >
                      <animate
                        attributeName="stroke-dashoffset"
                        values={flow === "forward" ? "0.16;-1" : "-1;0.16"}
                        dur={`${duration}s`}
                        repeatCount="indefinite"
                      />
                    </path>
                  ))}
                </g>
              ),
            )}
        </>
      )}
    </svg>
  );
}
