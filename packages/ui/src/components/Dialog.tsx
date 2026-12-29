import * as RadixDialog from "@radix-ui/react-dialog";
import { useComposedRefs } from "motion/react";
import { useState, useRef, useContext, type ComponentProps } from "react";
import {
  DialogPanel,
  OpenContext,
  TriggerContext,
  type DialogContentProps,
} from "./DialogPanel.js";
import { Button } from "./Button.js";
import { cn } from "../utils/cn.js";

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
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <RadixDialog.Root
      {...props}
      open={visible}
      onOpenChange={(next) => {
        if (open === undefined) setInternal(next);
        onOpenChange?.(next);
      }}
    >
      <TriggerContext.Provider value={trigger}>
        <OpenContext.Provider value={visible}>{children}</OpenContext.Provider>
      </TriggerContext.Provider>
    </RadixDialog.Root>
  );
}

export function DialogTrigger({
  ref,
  ...props
}: ComponentProps<typeof RadixDialog.Trigger>) {
  const trigger = useContext(TriggerContext);
  const triggerRef = useComposedRefs(ref, trigger);
  return <RadixDialog.Trigger {...props} ref={triggerRef} />;
}
export const DialogClose = RadixDialog.Close;

export type { DialogContentProps } from "./DialogPanel.js";

export function DialogContent(props: DialogContentProps) {
  return <DialogPanel {...props} />;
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
export function DialogFooter({
  className,
  children,
  showCloseButton = false,
  ...props
}: ComponentProps<"div"> & { showCloseButton?: boolean }) {
  return (
    <div
      {...props}
      className={cn(
        "swell:mt-6 swell:flex swell:flex-wrap swell:justify-end swell:gap-2",
        className,
      )}
    >
      {children}
      {showCloseButton && (
        <DialogClose asChild>
          <Button variant="outline">关闭</Button>
        </DialogClose>
      )}
    </div>
  );
}
