import { motion, useSpring } from "motion/react";
import { useEffect, useRef, type PropsWithChildren } from "react";
import { spring } from "../motion/presets.js";
import { cn } from "../utils/cn.js";

export type MagneticProps = PropsWithChildren<{
  className?: string;
  strength?: number;
  range?: number;
}>;

export function Magnetic({
  children,
  className,
  strength = 0.18,
  range = 24,
}: MagneticProps) {
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);
  const root = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    // 当前 Motion 的 hook 只读取挂载时的偏好。切换系统设置时立即停止尚未结束的弹簧。
    const preference = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    function onPreferenceChange() {
      if (!preference?.matches) return;
      x.jump(0);
      y.jump(0);
    }
    function reset() {
      x.set(0);
      y.set(0);
    }
    // 固定外层作为测量原点，感应范围延伸到相邻留白，避免透明元素阻挡其他按钮。
    function move(event: PointerEvent) {
      if (preference?.matches || event.pointerType !== "mouse" || !root.current)
        return;
      const box = root.current.getBoundingClientRect();
      const dx = event.clientX - box.left - box.width / 2;
      const dy = event.clientY - box.top - box.height / 2;
      const distance = Math.hypot(
        Math.max(0, Math.abs(dx) - box.width / 2),
        Math.max(0, Math.abs(dy) - box.height / 2),
      );
      if (distance > range) return reset();
      const factor =
        Math.min(strength, 10 / Math.max(1, Math.hypot(dx, dy))) *
        (range > 0 ? 1 - distance / range : 1);
      x.set(dx * factor);
      y.set(dy * factor);
    }
    preference?.addEventListener("change", onPreferenceChange);
    window.addEventListener("pointermove", move);
    window.addEventListener("blur", reset);
    window.addEventListener("scroll", reset, true);
    document.addEventListener("pointerleave", reset);
    return () => {
      preference?.removeEventListener("change", onPreferenceChange);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", reset);
      window.removeEventListener("scroll", reset, true);
      document.removeEventListener("pointerleave", reset);
    };
  }, [x, y, range, strength]);
  return (
    <span
      ref={root}
      className={cn("swell:relative swell:inline-flex", className)}
    >
      <motion.span className="swell:inline-flex" style={{ x, y }}>
        {children}
      </motion.span>
    </span>
  );
}
