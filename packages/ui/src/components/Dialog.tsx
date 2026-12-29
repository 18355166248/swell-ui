import * as RadixDialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import {
  createContext,
  useContext,
  useState,
  type ComponentProps,
} from "react";
import { easeOut, spring } from "../motion/presets";
import { cn } from "../utils/cn";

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
  return (
    <AnimatePresence>
      {/* 延后卸载整个 Portal，让遮罩和面板都能完成退出动画，再由 Radix 恢复焦点。 */}
      {open && (
        <RadixDialog.Portal key="dialog" forceMount container={container}>
          <RadixDialog.Overlay asChild>
            <motion.div
              className="fixed inset-0 z-50 bg-sw-scrim backdrop-blur-[3px]"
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
              "sw-box fixed top-1/2 left-1/2 z-50 max-h-[85dvh] w-[min(28rem,calc(100%-2rem))] -translate-1/2 overflow-auto rounded-sw-panel border border-sw-line bg-sw-surface p-6 text-sw-ink shadow-sw-modal outline-none",
              className,
            )}
          >
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{
                opacity: 0,
                y: 8,
                scale: 0.97,
                transition: { ...spring, opacity: easeOut },
              }}
              transition={{ ...spring, opacity: easeOut }}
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
  return <div {...props} className={cn("flex flex-col gap-2", className)} />;
}
export function DialogTitle({
  className,
  ...props
}: ComponentProps<typeof RadixDialog.Title>) {
  return (
    <RadixDialog.Title
      {...props}
      className={cn("sw-box text-lg font-semibold", className)}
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
      className={cn("sw-box text-sm leading-relaxed text-sw-muted", className)}
    />
  );
}
export function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn("mt-6 flex flex-wrap justify-end gap-2", className)}
    />
  );
}
