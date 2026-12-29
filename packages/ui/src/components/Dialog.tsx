import * as RadixDialog from "@radix-ui/react-dialog";
import { useState, type ComponentProps } from "react";
import {
  DialogPanel,
  OpenContext,
  type DialogContentProps,
} from "./DialogPanel.js";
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
