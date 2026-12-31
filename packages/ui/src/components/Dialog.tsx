import * as RadixDialog from "@radix-ui/react-dialog";
import type { ComponentProps } from "react";
import {
  DialogPanel,
  createDialogRoot,
  type DialogContentProps,
} from "./DialogPanel.js";
import { Button } from "./Button.js";
import { cn } from "../utils/cn.js";

export type DialogProps = RadixDialog.DialogProps;
export const { Root: Dialog, Trigger: DialogTrigger } =
  createDialogRoot(RadixDialog);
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
      className={cn(
        "sw-box sw-dialog-title swell:min-w-0 swell:wrap-anywhere swell:text-lg swell:font-semibold",
        className,
      )}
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
        "sw-box swell:min-w-0 swell:wrap-anywhere swell:text-sm swell:leading-relaxed swell:text-sw-muted",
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
