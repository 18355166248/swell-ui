import type { EasingDefinition, TapHandlers } from "motion";
import type { ComponentPropsWithRef } from "react";
import type { spring } from "./presets.js";

type Target = {
  scale?: number;
  opacity?: number;
  x?: number | string;
  y?: number | string;
  rotate?: number;
};

// 从 Motion 的 DOM 入口复用手势和缓动类型，避免引入 React 入口的 SVG 样式声明。
export type SwellMotionProps = {
  initial?: Target | false;
  animate?: Target;
  exit?: Target;
  whileHover?: Target;
  whileTap?: Target;
  layout?: boolean | "position" | "size" | "preserve-aspect";
  onTap?: TapHandlers["onTap"];
  transition?:
    | Partial<typeof spring>
    | {
        type?: "tween";
        duration?: number;
        ease?: EasingDefinition;
      };
};

// 拖拽及动画开始事件在 Motion 中有不同的回调签名，不能当作原生事件透传。
export type SwellElementProps<T extends "button" | "div"> = Omit<
  ComponentPropsWithRef<T>,
  "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
> &
  SwellMotionProps;
