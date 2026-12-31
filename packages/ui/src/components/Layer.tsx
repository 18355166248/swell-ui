import { AnimatePresence } from "motion/react";
import {
  useLayoutEffect,
  useRef,
  type ReactElement,
  type RefObject,
} from "react";
import { easeOut, spring } from "../motion/presets.js";
import { useMotionPreference } from "../motion/useMotionPreference.js";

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

// Radix 碰撞翻转后 data-side 可能与请求的 side 不同，方向交给 CSS 实时解析。
export function useLayerMotion(disableExitAnimation?: boolean) {
  const reduced = useMotionPreference();
  const quiet = reduced || disableExitAnimation;
  const hidden = { opacity: 0, scale: 0.96, "--sw-layer-offset": "4px" };
  return {
    initial: quiet ? (false as const) : hidden,
    animate: { opacity: 1, scale: 1, "--sw-layer-offset": "0px" },
    exit: quiet ? { opacity: 0 } : hidden,
    transition: quiet
      ? { duration: 0 }
      : { ...spring, opacity: easeOut, reduceMotion: false },
  };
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

// 立即卸载时 Radix 仍持有打开态的回调。只把本次关闭策略写给最后一次提交的面板，
// 使它的延迟卸载事件不受路由重新激活、甚至同步重挂新面板的影响。
export function useLayerCloseAutoFocus(
  open: boolean,
  disableExitAnimation: boolean | undefined,
  onCloseAutoFocus?: (event: Event) => void,
) {
  const policy = { disableExitAnimation, onCloseAutoFocus };
  const mounted = useRef<typeof policy | null>(null);
  useLayoutEffect(() => {
    if (open) mounted.current = policy;
    else if (disableExitAnimation && mounted.current) {
      Object.assign(mounted.current, policy);
      mounted.current = null;
    }
  });

  return (event: Event, restored = false) => {
    if (policy.onCloseAutoFocus) policy.onCloseAutoFocus(event);
    else if (policy.disableExitAnimation || restored) event.preventDefault();
  };
}

// 取消退场会复用 Radix FocusScope，不会触发挂载聚焦。解除 inert 后在绘制前收回焦点。
export function useReopenFocus(
  present: boolean,
  panel: RefObject<HTMLDivElement | null>,
  findTarget: (node: HTMLDivElement) => HTMLElement | null | undefined,
) {
  const wasPresent = useRef(present);
  useLayoutEffect(() => {
    const reopening = present && !wasPresent.current;
    wasPresent.current = present;
    const node = panel.current;
    if (!reopening || !node || node.contains(node.ownerDocument.activeElement))
      return;
    findTarget(node)?.focus({ preventScroll: true });
    if (!node.contains(node.ownerDocument.activeElement))
      node.focus({ preventScroll: true });
  }, [present, panel, findTarget]);
}
