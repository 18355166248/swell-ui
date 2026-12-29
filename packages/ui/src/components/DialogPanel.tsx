import * as RadixDialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { createContext, useContext, type ComponentProps } from "react";
import { easeOut, spring } from "../motion/presets.js";
import { useMotionPreference } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";

export const OpenContext = createContext(false);

export type DialogContentProps = Omit<
  ComponentProps<typeof RadixDialog.Content>,
  "asChild" | "forceMount"
> & {
  container?: RadixDialog.DialogPortalProps["container"];
};

const sides = {
  left: "swell:inset-y-0 swell:left-0 swell:w-[min(26rem,90vw)] swell:rounded-r-sw-panel",
  right:
    "swell:inset-y-0 swell:right-0 swell:w-[min(26rem,90vw)] swell:rounded-l-sw-panel",
  bottom:
    "swell:inset-x-0 swell:bottom-0 swell:max-h-[85dvh] swell:rounded-t-sw-panel swell:pb-[max(1.5rem,env(safe-area-inset-bottom))]",
};

export function DialogPanel({
  side,
  container,
  className,
  children,
  ...props
}: DialogContentProps & { side?: keyof typeof sides }) {
  const open = useContext(OpenContext);
  const reduced = useMotionPreference();
  const hidden = reduced
    ? { opacity: 0 }
    : side === "bottom"
      ? { y: "100%" }
      : side
        ? { x: side === "right" ? "100%" : "-100%" }
        : { opacity: 0, y: 10, scale: 0.96, filter: "blur(6px)" };
  return (
    <AnimatePresence>
      {/* 延后卸载整个 Portal，让遮罩和面板都能完成退出动画，再由 Radix 恢复焦点。 */}
      {open && (
        <RadixDialog.Portal key="dialog" forceMount container={container}>
          <RadixDialog.Overlay asChild>
            <motion.div
              className="swell:fixed swell:inset-0 swell:z-50 swell:bg-sw-scrim swell:backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={easeOut}
            />
          </RadixDialog.Overlay>
          <RadixDialog.Content
            asChild
            {...props}
            data-side={side}
            className={cn(
              "sw-box swell:fixed swell:z-50 swell:overflow-auto swell:border swell:border-sw-line swell:bg-sw-surface swell:p-6 swell:text-sw-ink swell:shadow-sw-modal swell:outline-none",
              side
                ? sides[side]
                : "swell:top-1/2 swell:left-1/2 swell:max-h-[85dvh] swell:w-[min(28rem,calc(100%-2rem))] swell:-translate-1/2 swell:rounded-sw-panel",
              className,
            )}
          >
            <motion.div
              initial={hidden}
              animate={
                side
                  ? { opacity: 1, x: "0%", y: "0%" }
                  : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
              }
              exit={hidden}
              transition={{ ...spring, opacity: easeOut, filter: easeOut }}
            >
              {children}
            </motion.div>
          </RadixDialog.Content>
        </RadixDialog.Portal>
      )}
    </AnimatePresence>
  );
}
