import * as Primitive from "@radix-ui/react-alert-dialog";
import { createContext, useContext, type ComponentProps } from "react";
import { cn } from "../utils/cn.js";
import { DialogHeader, DialogFooter } from "./Dialog.js";
import {
  createDialogRoot,
  DialogPanel,
  OpenContext,
  type DialogContentProps,
} from "./DialogPanel.js";

export type AlertDialogProps = Primitive.AlertDialogProps;
const parts = createDialogRoot(Primitive);
const InPortal = createContext(false);
export function AlertDialog(props: AlertDialogProps) {
  return (
    <InPortal.Provider value={false}>
      <parts.Root {...props} />
    </InPortal.Provider>
  );
}
export const AlertDialogTrigger = parts.Trigger;
export const AlertDialogHeader = DialogHeader;
export function AlertDialogFooter(props: ComponentProps<"div">) {
  return <DialogFooter {...props} />;
}

// 显式组合时由调用方提供遮罩，默认 Content 则自带 Portal 与遮罩。
export function AlertDialogPortal({
  children,
  ...props
}: Primitive.AlertDialogPortalProps) {
  return (
    <InPortal.Provider value>
      <Primitive.Portal {...props} forceMount>
        {children}
      </Primitive.Portal>
    </InPortal.Provider>
  );
}
export function AlertDialogOverlay({
  className,
  ...props
}: ComponentProps<typeof Primitive.Overlay>) {
  const open = useContext(OpenContext);
  return open ? (
    <Primitive.Overlay
      {...props}
      className={cn(
        "swell:fixed swell:inset-0 swell:z-50 swell:bg-sw-scrim swell:backdrop-blur-sm",
        className,
      )}
    />
  ) : null;
}

export type AlertDialogContentProps = Omit<
  DialogContentProps,
  "showCloseButton" | "onInteractOutside" | "onPointerDownOutside"
>;
export function AlertDialogContent(props: AlertDialogContentProps) {
  const inPortal = useContext(InPortal);
  return <DialogPanel {...props} primitive={Primitive} inPortal={inPortal} />;
}

export function AlertDialogTitle({
  className,
  ...props
}: ComponentProps<typeof Primitive.Title>) {
  return (
    <Primitive.Title
      {...props}
      className={cn("sw-box swell:text-lg swell:font-semibold", className)}
    />
  );
}
export function AlertDialogDescription({
  className,
  ...props
}: ComponentProps<typeof Primitive.Description>) {
  return (
    <Primitive.Description
      {...props}
      className={cn(
        "sw-box swell:text-sm swell:leading-relaxed swell:text-sw-muted",
        className,
      )}
    />
  );
}

export function AlertDialogAction({
  className,
  asChild,
  ...props
}: ComponentProps<typeof Primitive.Action>) {
  return (
    <Primitive.Action
      {...props}
      asChild={asChild}
      className={cn(
        !asChild &&
          "sw-control swell:h-10 swell:rounded-sw-control swell:bg-sw-primary swell:px-4 swell:text-sm swell:font-medium swell:text-sw-inverse swell:disabled:opacity-55",
        className,
      )}
    />
  );
}
export function AlertDialogCancel({
  className,
  asChild,
  ...props
}: ComponentProps<typeof Primitive.Cancel>) {
  return (
    <Primitive.Cancel
      {...props}
      data-swell-slot="alert-dialog-cancel"
      asChild={asChild}
      className={cn(
        !asChild &&
          "sw-control swell:h-10 swell:rounded-sw-control swell:border swell:border-sw-line swell:px-4 swell:text-sm swell:font-medium swell:text-sw-ink swell:hover:bg-sw-soft swell:disabled:opacity-55",
        className,
      )}
    />
  );
}
