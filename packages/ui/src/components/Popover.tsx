import { getTabbableCandidates, isVisible } from "@radix-ui/utils/dom";
import * as Primitive from "@radix-ui/react-popover";
import { motion, useIsPresent, useComposedRefs } from "motion/react";
import {
  createContext,
  useContext,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import { easeOut, spring } from "../motion/presets.js";
import { useMotionPreference } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";
import { exitInteraction } from "../utils/exitInteraction.js";
import {
  LayerPresence,
  surfaceClass,
  useLayerCloseAutoFocus,
  useReopenFocus,
  type LayerProps,
} from "./Layer.js";

export const PopoverTrigger = Primitive.Trigger;
export const PopoverAnchor = Primitive.Anchor;
export const PopoverClose = Primitive.Close;
const Open = createContext(false);
export type PopoverProps = Primitive.PopoverProps;

export function Popover({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  ...props
}: PopoverProps) {
  const [internal, setInternal] = useState(defaultOpen);
  const visible = open ?? internal;
  return (
    <Primitive.Root
      {...props}
      open={visible}
      onOpenChange={(next) => {
        if (open === undefined) setInternal(next);
        onOpenChange?.(next);
      }}
    >
      <Open.Provider value={visible}>{children}</Open.Provider>
    </Primitive.Root>
  );
}

export type PopoverContentProps = Omit<
  ComponentProps<typeof Primitive.Content>,
  "asChild" | "forceMount"
> &
  LayerProps & {
    container?: Primitive.PopoverPortalProps["container"];
  };
export function PopoverContent({
  disableExitAnimation,
  ...props
}: PopoverContentProps) {
  const open = useContext(Open);
  const closeAutoFocus = useLayerCloseAutoFocus(
    open,
    disableExitAnimation,
    props.onCloseAutoFocus,
  );
  return (
    <LayerPresence open={open} disableExitAnimation={disableExitAnimation}>
      <Panel {...props} onCloseAutoFocus={closeAutoFocus} />
    </LayerPresence>
  );
}

function firstFocusable(node: HTMLDivElement) {
  return getTabbableCandidates(node).find(
    (item) => !item.closest("[inert]") && isVisible(item),
  );
}

function Panel({
  ref,
  container,
  surface = "default",
  children,
  className,
  style,
  ...props
}: PopoverContentProps) {
  const present = useIsPresent();
  const panel = useRef<HTMLDivElement>(null);
  const panelRef = useComposedRefs(ref, panel);
  useReopenFocus(present, panel, firstFocusable);
  const reduced = useMotionPreference();
  const transition = reduced
    ? { duration: 0 }
    : { ...spring, opacity: easeOut, reduceMotion: false };
  const hidden = { opacity: 0, scale: reduced ? 1 : 0.95 };
  return (
    <Primitive.Portal forceMount container={container}>
      <Primitive.Content
        sideOffset={6}
        collisionPadding={8}
        tabIndex={-1}
        {...props}
        ref={panelRef}
        asChild
        {...(!present && exitInteraction)}
        style={present ? style : { ...style, pointerEvents: "none" }}
        data-surface={surface}
        className={cn(
          "sw-box swell:z-50 swell:w-72 swell:max-w-[var(--radix-popover-content-available-width)] swell:max-h-[var(--radix-popover-content-available-height)] swell:origin-[var(--radix-popover-content-transform-origin)] swell:overflow-auto swell:rounded-sw-panel swell:border swell:border-sw-line swell:bg-sw-surface swell:p-4 swell:text-sm swell:text-sw-ink swell:shadow-sw-raised swell:outline-none",
          surfaceClass(surface),
          className,
        )}
      >
        <motion.div
          initial={reduced ? false : hidden}
          animate={{ opacity: 1, scale: 1 }}
          exit={hidden}
          transition={transition}
        >
          {children}
        </motion.div>
      </Primitive.Content>
    </Primitive.Portal>
  );
}
