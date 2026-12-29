import { DialogPanel, type DialogContentProps } from "./DialogPanel.js";

export {
  Dialog as Drawer,
  DialogTrigger as DrawerTrigger,
  DialogClose as DrawerClose,
  DialogHeader as DrawerHeader,
  DialogTitle as DrawerTitle,
  DialogDescription as DrawerDescription,
  DialogFooter as DrawerFooter,
  type DialogProps as DrawerProps,
} from "./Dialog.js";

export type DrawerContentProps = DialogContentProps & {
  side?: "right" | "left" | "bottom";
};

export function DrawerContent({
  side = "right",
  ...props
}: DrawerContentProps) {
  return <DialogPanel {...props} side={side} />;
}
