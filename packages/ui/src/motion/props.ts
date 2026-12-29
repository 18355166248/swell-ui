import type { ComponentPropsWithRef } from "react";
import type { spring, easeOut } from "./presets.js";

type Target = {
  scale?: number;
  opacity?: number;
  x?: number | string;
  y?: number | string;
  rotate?: number;
};

// 只公开组件支持的动效参数，避免把 Motion 内部的 SVG 样式声明带入宿主。
// 拖拽及动画开始事件在 Motion 中有不同的回调签名，不能当作原生事件透传。
export type SwellElementProps<T extends "button" | "div"> = Omit<
  ComponentPropsWithRef<T>,
  "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
> & {
  initial?: Target | false;
  animate?: Target;
  exit?: Target;
  whileHover?: Target;
  whileTap?: Target;
  transition?: Partial<typeof spring> | Partial<typeof easeOut>;
};
