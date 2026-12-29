import { AnimatePresence } from "motion/react";
import type { ReactElement } from "react";

export type Surface = "default" | "frosted" | "glass";
export type LayerProps = {
  surface?: Surface;
  /** 保活路由失活时，与 open={false} 同帧传入，立即移除浮层和遮罩。 */
  disableExitAnimation?: boolean;
};

export function surfaceClass(surface: Surface) {
  return (
    surface !== "default" &&
    "sw-layer swell:backdrop-blur-xl swell:backdrop-saturate-180"
  );
}

export function LayerPresence({
  open,
  disableExitAnimation,
  children,
}: Pick<LayerProps, "disableExitAnimation"> & {
  open: boolean;
  children: ReactElement;
}) {
  // 连同 AnimatePresence 一起卸载，也能打断已经开始的退场，打开时切换策略不重挂。
  if (!open && disableExitAnimation) return null;
  return <AnimatePresence>{open && children}</AnimatePresence>;
}
