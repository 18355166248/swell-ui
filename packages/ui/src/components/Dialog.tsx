import * as RadixDialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  createContext,
  useContext,
  useState,
  type ComponentProps,
} from "react";
import { easeOut, spring } from "../motion/presets.js";
import { cn } from "../utils/cn.js";

const OpenContext = createContext(false);

export type DialogProps = RadixDialog.DialogProps;
export function Dialog({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  ...props
}: DialogProps) {
  const [internal, setInternal] = useState(defaultOpen);
  const visible = open ?? internal;
  return (
    <RadixDialog.Root
      {...props}
      open={visible}
      onOpenChange={(next) => {
        if (open === undefined) setInternal(next);
        onOpenChange?.(next);
      }}
    >
      <OpenContext.Provider value={visible}>{children}</OpenContext.Provider>
    </RadixDialog.Root>
  );
}

export const DialogTrigger = RadixDialog.Trigger;
export const DialogClose = RadixDialog.Close;

export type DialogContentProps = Omit<
  ComponentProps<typeof RadixDialog.Content>,
  "asChild" | "forceMount"
> & {
  container?: RadixDialog.DialogPortalProps["container"];
};

export function DialogContent({
  container,
  className,
  children,
  ...props
}: DialogContentProps) {
  const open = useContext(OpenContext);
  const reduced = useReducedMotion();
  const hidden = reduced
    ? { opacity: 0 }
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
            className={cn(
              "sw-box swell:fixed swell:top-1/2 swell:left-1/2 swell:z-50 swell:max-h-[85dvh] swell:w-[min(28rem,calc(100%-2rem))] swell:-translate-1/2 swell:overflow-auto swell:rounded-sw-panel swell:border swell:border-sw-line swell:bg-sw-surface swell:p-6 swell:text-sw-ink swell:shadow-sw-modal swell:outline-none",
              className,
            )}
          >
            <motion.div
              initial={hidden}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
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

export function DialogHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn("swell:flex swell:flex-col swell:gap-2", className)}
    />
  );
}
export function DialogTitle({
  className,
  ...props
}: ComponentProps<typeof RadixDialog.Title>) {
  return (
    <RadixDialog.Title
      {...props}
      className={cn("sw-box swell:text-lg swell:font-semibold", className)}
    />
  );
}
export function DialogDescription({
  className,
  ...props
}: ComponentProps<typeof RadixDialog.Description>) {
  return (
    <RadixDialog.Description
      {...props}
      className={cn(
        "sw-box swell:text-sm swell:leading-relaxed swell:text-sw-muted",
        className,
      )}
    />
  );
}
export function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn(
        "swell:mt-6 swell:flex swell:flex-wrap swell:justify-end swell:gap-2",
        className,
      )}
    />
  );
}
