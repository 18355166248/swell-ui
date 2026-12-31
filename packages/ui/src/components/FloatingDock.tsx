import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { spring } from "../motion/presets.js";
import { useMotionPreference as useReducedMotion } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";
import { surfaceClass, type Surface } from "./Layer.js";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./Tooltip.js";

export type FloatingDockItem = {
  label: string;
  icon: ReactNode;
  onClick?: () => void;
};

export type FloatingDockProps = {
  items: readonly FloatingDockItem[];
  surface?: Surface;
  className?: string;
  "aria-label"?: string;
};

export function FloatingDock({
  items,
  surface = "glass",
  className,
  "aria-label": label = "快捷操作",
}: FloatingDockProps) {
  const cursor = useMotionValue(Infinity);
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    if (reduced) cursor.set(Infinity);
  }, [reduced, cursor]);
  return (
    <TooltipProvider delayDuration={150}>
      <div
        role="group"
        aria-label={label}
        data-surface={surface}
        className={cn(
          "sw-box swell:inline-flex swell:min-w-0 swell:max-w-full swell:items-center swell:gap-2 swell:rounded-3xl swell:border swell:border-sw-line swell:bg-sw-surface swell:p-2 swell:text-sw-ink swell:shadow-sw-raised",
          surfaceClass(surface),
          className,
        )}
        onPointerMove={(event) => {
          if (!reduced && event.pointerType !== "touch")
            cursor.set(event.clientX);
        }}
        onPointerLeave={() => cursor.set(Infinity)}
        onPointerCancel={() => cursor.set(Infinity)}
        onKeyDown={(event) => {
          const buttons = event.currentTarget.querySelectorAll("button");
          const index = Array.from(buttons).findIndex(
            (button) => button === event.target,
          );
          if (index < 0) return;
          const step =
            event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
          if (!step) return;
          event.preventDefault();
          buttons[(index + step + buttons.length) % buttons.length].focus();
        }}
      >
        {/* 纵向留白抵消图标上浮和缩放，提示通过 Portal 独立定位。 */}
        <div
          className={cn(
            "sw-dock-scroll swell:flex swell:min-w-0 swell:items-center swell:overflow-x-auto swell:overscroll-x-contain",
            !reduced && "swell:scroll-smooth",
          )}
          onScroll={() => cursor.set(Infinity)}
        >
          {items.map((item) => (
            <DockButton
              key={item.label}
              item={item}
              cursor={cursor}
              reduced={reduced}
            />
          ))}
        </div>
      </div>
    </TooltipProvider>
  );
}

function DockButton({
  item,
  cursor,
  reduced,
}: {
  item: FloatingDockItem;
  cursor: MotionValue<number>;
  reduced: boolean;
}) {
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  useLayoutEffect(() => {
    const target = button.current;
    const track = target?.parentElement;
    if (!keyboardFocus || !target || !track) return;
    // Radix 在 window 捕获滚动时关闭提示，仅为滚入可视区的键盘焦点恢复提示。
    const showFocusedItem = () => {
      const rect = target.getBoundingClientRect();
      const bounds = track.getBoundingClientRect();
      setOpen(rect.left >= bounds.left && rect.right <= bounds.right);
    };
    track.addEventListener("scroll", showFocusedItem);
    return () => track.removeEventListener("scroll", showFocusedItem);
  }, [keyboardFocus]);
  // 外层按钮保持原始命中区域，避免缩放改变测距原点和相邻项的位置。
  const weight = useTransform(cursor, (x) => {
    if (!button.current || !Number.isFinite(x)) return 0;
    const rect = button.current.getBoundingClientRect();
    const distance = x - rect.left - rect.width / 2;
    return Math.exp(-0.5 * (distance / 42) ** 2);
  });
  const proximity = useSpring(weight, spring);
  // 快速恢复动效时，不能让旧位置的弹簧从复位途中继续播放。
  useLayoutEffect(() => {
    if (reduced) proximity.jump(0);
  }, [reduced, proximity]);
  const scale = useTransform(proximity, (value) => 1 + 0.46 * value);
  const y = useTransform(proximity, (value) => -12 * value);
  return (
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger asChild>
        <button
          type="button"
          ref={button}
          aria-label={item.label}
          onFocus={(event) =>
            setKeyboardFocus(event.currentTarget.matches(":focus-visible"))
          }
          onBlur={() => setKeyboardFocus(false)}
          onPointerDown={() => setKeyboardFocus(false)}
          onClick={item.onClick}
          className="sw-control swell:grid swell:size-11 swell:shrink-0 swell:place-items-center swell:rounded-xl swell:hover:bg-sw-soft"
        >
          <motion.span
            aria-hidden="true"
            className="swell:pointer-events-none swell:inline-flex"
            style={{ scale: reduced ? 1 : scale, y: reduced ? 0 : y }}
          >
            {item.icon}
          </motion.span>
        </button>
      </TooltipTrigger>
      <TooltipContent
        sideOffset={reduced ? 7 : 20}
        onEscapeKeyDown={() => setKeyboardFocus(false)}
      >
        {item.label}
      </TooltipContent>
    </Tooltip>
  );
}
