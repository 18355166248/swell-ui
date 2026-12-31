import {
  useContext,
  useEffect,
  useRef,
  type ComponentPropsWithRef,
  type CSSProperties,
} from "react";
import {
  MotionPreference,
  useMotionPreference,
} from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";

export type MeshGradientProps = ComponentPropsWithRef<"div"> & {
  variant?: "ocean" | "aurora" | "cream" | "custom";
  /** 传入 2–4 种颜色，按顺序循环填充四个光斑。 */
  colors?: readonly string[];
  /** 流速倍率，设为 0 时静止。 */
  speed?: number;
  /** 模糊半径，单位为 px。 */
  blur?: number;
  interactive?: boolean;
};

export function MeshGradient({
  variant = "ocean",
  colors,
  speed = 1,
  blur = 24,
  interactive = false,
  children,
  className,
  ...props
}: MeshGradientProps) {
  const preference = useContext(MotionPreference);
  const reduced = useMotionPreference();
  const moving = !reduced && Number.isFinite(speed) && speed > 0;
  const field = useRef<HTMLDivElement>(null);
  const palette = colors && colors.length >= 2 ? colors.slice(0, 4) : undefined;

  useEffect(() => {
    if (!interactive || !moving) return;
    const fine = window.matchMedia?.("(pointer: fine)");
    if (!fine) return;
    const layer = field.current!;
    const container = layer.closest<HTMLElement>(".sw-mesh")!;
    function reset() {
      layer.style.transform = "";
    }
    function track(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      const { left, top, width, height } = container.getBoundingClientRect();
      if (!width || !height) return;
      const x = ((event.clientX - left) / width - 0.5) * 6;
      const y = ((event.clientY - top) / height - 0.5) * 6;
      layer.style.transform = `translate3d(${x}%, ${y}%, 0)`;
    }
    function stop() {
      container.removeEventListener("pointermove", track);
      container.removeEventListener("pointerleave", reset);
      container.removeEventListener("pointercancel", reset);
      reset();
    }
    function sync() {
      if (!fine.matches) return stop();
      container.addEventListener("pointermove", track);
      container.addEventListener("pointerleave", reset);
      container.addEventListener("pointercancel", reset);
    }
    sync();
    fine.addEventListener("change", sync);
    return () => {
      fine.removeEventListener("change", sync);
      stop();
    };
  }, [interactive, moving]);

  return (
    <div
      {...props}
      className={cn("sw-mesh swell:relative swell:isolate", className)}
      data-variant={variant}
    >
      {/* 只裁切背景，让内容的焦点轮廓和阴影可以延伸到容器外。 */}
      <div
        aria-hidden="true"
        className="sw-mesh-layer swell:pointer-events-none swell:absolute swell:inset-0 swell:-z-10 swell:overflow-hidden"
        data-motion={preference}
        data-moving={moving}
        style={
          {
            "--sw-mesh-period": moving ? `${16 / speed}s` : undefined,
            "--sw-mesh-blur": `${Number.isFinite(blur) ? Math.max(0, blur) : 24}px`,
          } as CSSProperties
        }
      >
        <div ref={field} className="sw-mesh-field">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              style={palette && { color: palette[i % palette.length] }}
            />
          ))}
        </div>
      </div>
      {children}
    </div>
  );
}
