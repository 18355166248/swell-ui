import { useEffect, useRef, useState, type RefObject } from "react";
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
  const svg = useRef<SVGSVGElement>(null);
  const [path, setPath] = useState("");
  // 子组件布局阶段父容器和后续兄弟的 ref 还未挂载。
  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      setPath("");
      return;
    }
    let frame: number | undefined;
    function schedule() {
      if (frame === undefined) frame = requestAnimationFrame(measure);
    }
    const resize =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(schedule)
        : null;
    let observed = new Set<Element>();
    const measure = () => {
      frame = undefined;
      // 同一个 ref 可以延迟挂载或换绑节点，按本帧的真实端点更新尺寸观察。
      const from = fromRef.current;
      const to = toRef.current;
      const targets = new Set([container]);
      if (from) targets.add(from);
      if (to) targets.add(to);
      for (const node of observed) {
        if (!targets.has(node)) resize?.unobserve(node);
      }
      for (const node of targets) {
        if (!observed.has(node)) resize?.observe(node);
      }
      observed = targets;
      if (!from || !to) {
        setPath("");
        return;
      }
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
    // 尺寸不变的布局移动不会触发 ResizeObserver，忽略连线自身的路径增删。
    const mutations = new MutationObserver((records) => {
      if (records.some((record) => !svg.current?.contains(record.target)))
        schedule();
    });
    mutations.observe(container, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style", "class"],
    });
    // CSS 过渡或动画只在起始帧改动样式，结束或取消时再按实际位置校准。
    const motionEvents = ["transitionend", "transitioncancel", "animationend"];
    for (const type of motionEvents) container.addEventListener(type, schedule);
    window.addEventListener("resize", schedule);
    return () => {
      mutations.disconnect();
      resize?.disconnect();
      for (const type of motionEvents)
        container.removeEventListener(type, schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, [containerRef, fromRef, toRef, curvature]);

  return (
    <svg
      ref={svg}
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
