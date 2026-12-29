import { motion } from "motion/react";
import {
  createContext,
  useContext,
  useId,
  type ComponentProps,
  type ReactNode,
} from "react";
import { spring } from "../motion/presets.js";
import type { SwellElementProps } from "../motion/props.js";
import { useMotionPreference as useReducedMotion } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";
import {
  Dialog,
  DialogTrigger,
  DialogTitle,
  DialogClose,
  DialogDescription,
  type DialogProps,
  type DialogContentProps,
} from "./Dialog.js";
import { DialogPanel } from "./DialogPanel.js";

const SharedId = createContext<string | undefined>(undefined);
const PortalContainer =
  createContext<DialogContentProps["container"]>(undefined);
export type MorphingDialogProps = DialogProps;
export type MorphingDialogTriggerProps = SwellElementProps<"button">;
export type MorphingDialogContainerProps = {
  children: ReactNode;
  container?: DialogContentProps["container"];
};
export type MorphingDialogContentProps = DialogContentProps;
export type MorphingDialogTitleProps = ComponentProps<typeof DialogTitle>;
export type MorphingDialogDescriptionProps = ComponentProps<
  typeof DialogDescription
>;
export type MorphingDialogCloseProps = ComponentProps<typeof DialogClose>;

export function MorphingDialog(props: MorphingDialogProps) {
  const id = useId();
  return (
    <SharedId.Provider value={id}>
      <Dialog {...props} />
    </SharedId.Provider>
  );
}

export function MorphingDialogTrigger({
  className,
  ...props
}: MorphingDialogTriggerProps) {
  const id = useContext(SharedId);
  const reduced = useReducedMotion();
  return (
    <DialogTrigger asChild>
      <motion.button
        type="button"
        transition={spring}
        {...props}
        layoutId={reduced ? undefined : id}
        className={cn(
          "sw-control swell:rounded-sw-panel swell:border swell:border-sw-line swell:bg-sw-surface swell:p-4 swell:text-left swell:text-sw-ink swell:shadow-sw-raised",
          className,
        )}
      />
    </DialogTrigger>
  );
}

export function MorphingDialogContainer({
  children,
  container,
}: MorphingDialogContainerProps) {
  return (
    <PortalContainer.Provider value={container}>
      {children}
    </PortalContainer.Provider>
  );
}

export function MorphingDialogContent(props: MorphingDialogContentProps) {
  const id = useContext(SharedId);
  const container = useContext(PortalContainer);
  return <DialogPanel container={container} {...props} sharedLayoutId={id} />;
}

export {
  DialogTitle as MorphingDialogTitle,
  DialogDescription as MorphingDialogDescription,
  DialogClose as MorphingDialogClose,
};
