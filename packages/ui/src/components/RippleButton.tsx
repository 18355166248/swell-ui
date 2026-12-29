import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useMotionPreference } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";
import { ButtonSurface, type ButtonProps } from "./Button.js";

export type RippleButtonProps = ButtonProps<HTMLButtonElement>;

export function RippleButton({
  className,
  onClick,
  ...props
}: RippleButtonProps) {
  const reduced = useMotionPreference();
  const nextId = useRef(0);
  const [waves, setWaves] = useState<
    { id: number; x: number; y: number; radius: number }[]
  >([]);
  useEffect(() => {
    // 系统切换时丢弃未结束的波纹，重新允许动效后不重播。
    if (reduced) setWaves((current) => (current.length ? [] : current));
  }, [reduced]);
  return (
    <ButtonSurface
      {...props}
      className={cn("swell:overflow-hidden", className)}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || reduced) return;
        const button = event.currentTarget;
        const box = button.getBoundingClientRect();
        // 按压动画会缩放按钮，先换算回动画前的本地坐标，再扣除边框。
        const width = button.offsetWidth || box.width;
        const height = button.offsetHeight || box.height;
        // 键盘激活从中心扩散，半径覆盖距点击点最远的角。
        const x =
          event.detail && box.width
            ? ((event.clientX - box.left) * width) / box.width
            : width / 2;
        const y =
          event.detail && box.height
            ? ((event.clientY - box.top) * height) / box.height
            : height / 2;
        const radius = Math.hypot(
          Math.max(x, width - x),
          Math.max(y, height - y),
        );
        const wave = {
          id: nextId.current++,
          x: x - button.clientLeft,
          y: y - button.clientTop,
          radius,
        };
        setWaves((current) => [...current, wave]);
      }}
      overlay={waves.map(({ id, x, y, radius }) => (
        <motion.span
          key={id}
          aria-hidden="true"
          className="sw-ripple swell:motion-reduce:hidden swell:pointer-events-none swell:absolute swell:rounded-full swell:bg-current"
          style={{
            left: x - radius,
            top: y - radius,
            width: radius * 2,
            height: radius * 2,
          }}
          initial={{ scale: 0, opacity: 0.25 }}
          animate={{ scale: 1, opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          onAnimationComplete={() =>
            setWaves((current) => current.filter((wave) => wave.id !== id))
          }
        />
      ))}
    />
  );
}
