import { X } from "lucide-react";
import { Button } from "./Button.js";
import * as RadixDialog from "@radix-ui/react-dialog";
import { motion, useComposedRefs, useIsPresent } from "motion/react";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type RefObject,
  type ComponentProps,
} from "react";
import { easeOut, spring } from "../motion/presets.js";
import { useMotionPreference } from "../motion/useMotionPreference.js";
import { exitInteraction } from "../utils/exitInteraction.js";
import { cn } from "../utils/cn.js";
import {
  LayerPresence,
  surfaceClass,
  useLayerCloseAutoFocus,
  useReopenFocus,
  type LayerProps,
} from "./Layer.js";

const TriggerContext =
  createContext<RefObject<HTMLButtonElement | null> | null>(null);
export const OpenContext = createContext(false);

// AlertDialog 使用独立的 Radix scope，开关和退场焦点策略与 Dialog 一致。
export function createDialogRoot(
  Primitive: Pick<typeof RadixDialog, "Root" | "Trigger">,
) {
  function Root({
    open,
    defaultOpen = false,
    onOpenChange,
    children,
    ...props
  }: RadixDialog.DialogProps) {
    const [internal, setInternal] = useState(defaultOpen);
    const visible = open ?? internal;
    const trigger = useRef<HTMLButtonElement>(null);
    return (
      <Primitive.Root
        {...props}
        open={visible}
        onOpenChange={(next) => {
          if (open === undefined) setInternal(next);
          onOpenChange?.(next);
        }}
      >
        <TriggerContext.Provider value={trigger}>
          <OpenContext.Provider value={visible}>
            {children}
          </OpenContext.Provider>
        </TriggerContext.Provider>
      </Primitive.Root>
    );
  }

  function Trigger({
    ref,
    ...props
  }: ComponentProps<typeof Primitive.Trigger>) {
    const trigger = useContext(TriggerContext);
    const triggerRef = useComposedRefs(ref, trigger);
    return <Primitive.Trigger {...props} ref={triggerRef} />;
  }
  return { Root, Trigger };
}

export type DialogContentProps = Omit<
  ComponentProps<typeof RadixDialog.Content>,
  "asChild" | "forceMount"
> &
  LayerProps & {
    showCloseButton?: boolean;
    container?: RadixDialog.DialogPortalProps["container"];
  };

const sides = {
  left: "swell:inset-y-0 swell:left-0 swell:w-[min(26rem,90vw)] swell:rounded-r-sw-panel",
  right:
    "swell:inset-y-0 swell:right-0 swell:w-[min(26rem,90vw)] swell:rounded-l-sw-panel",
  bottom:
    "swell:inset-x-0 swell:bottom-0 swell:max-h-[85dvh] swell:rounded-t-sw-panel swell:pb-[max(1.5rem,env(safe-area-inset-bottom))]",
};

type PanelProps = DialogContentProps & {
  overlayRef?: RefObject<HTMLDivElement | null>;
  sharedLayoutId?: string;
  side?: keyof typeof sides;
  primitive?: Pick<typeof RadixDialog, "Portal" | "Overlay" | "Content">;
  inPortal?: boolean;
};

export function DialogPanel({ disableExitAnimation, ...props }: PanelProps) {
  const open = useContext(OpenContext);
  const closeAutoFocus = useLayerCloseAutoFocus(
    open,
    disableExitAnimation,
    props.onCloseAutoFocus,
  );
  return (
    <LayerPresence open={open} disableExitAnimation={disableExitAnimation}>
      <PanelPortal {...props} closeAutoFocus={closeAutoFocus} />
    </LayerPresence>
  );
}

function cancelButton(node: HTMLDivElement) {
  return node.getAttribute("role") === "alertdialog"
    ? node.querySelector<HTMLElement>('[data-swell-slot="alert-dialog-cancel"]')
    : null;
}

function PanelPortal({
  closeAutoFocus,
  overlayRef,
  primitive: Primitive = RadixDialog,
  inPortal,
  surface = "default",
  ref,
  onCloseAutoFocus,
  side,
  sharedLayoutId,
  showCloseButton = false,
  container,
  className,
  children,
  ...props
}: PanelProps & { closeAutoFocus: ReturnType<typeof useLayerCloseAutoFocus> }) {
  // AnimatePresence 保留上一次的 props，退场状态须从内部读取。
  const present = useIsPresent();
  const trigger = useContext(TriggerContext);
  const panel = useRef<HTMLDivElement>(null);
  const panelRef = useComposedRefs(ref, panel);
  useReopenFocus(present, panel, cancelButton);
  useEffect(() => {
    if (present || !panel.current) return;
    const doc = panel.current.ownerDocument;
    const active = doc.activeElement;
    // 允许非模态弹窗的外部目标保留焦点，尊重宿主的自定义焦点回调。
    if (!panel.current.contains(active) && active !== doc.body) return;
    if (active instanceof HTMLElement) active.blur();
    if (!onCloseAutoFocus) trigger?.current?.focus({ preventScroll: true });
  }, [present, trigger, onCloseAutoFocus]);
  const reduced = useMotionPreference();
  const hidden =
    reduced || sharedLayoutId
      ? { opacity: 0 }
      : side === "bottom"
        ? { y: "100%" }
        : side
          ? { x: side === "right" ? "100%" : "-100%" }
          : { opacity: 0, y: 10, scale: 0.96, filter: "blur(6px)" };
  const transition = reduced
    ? { duration: 0 }
    : { ...spring, opacity: easeOut, filter: easeOut, reduceMotion: false };
  const content = (
    <Primitive.Content
      asChild
      {...props}
      ref={panelRef}
      style={present ? props.style : { ...props.style, pointerEvents: "none" }}
      {...(!present && exitInteraction)}
      onCloseAutoFocus={(event) => closeAutoFocus(event, !present)}
      data-side={side}
      data-surface={surface}
      className={cn(
        "sw-box sw-modal swell:fixed swell:z-50 swell:overflow-auto swell:border swell:border-sw-line swell:bg-sw-surface swell:p-6 swell:text-sw-ink swell:shadow-sw-modal swell:outline-none",
        side
          ? sides[side]
          : sharedLayoutId
            ? "swell:inset-0 swell:m-auto swell:h-fit swell:max-h-[85dvh] swell:w-[min(28rem,calc(100%-2rem))] swell:rounded-sw-panel"
            : "swell:top-1/2 swell:left-1/2 swell:max-h-[85dvh] swell:w-[min(28rem,calc(100%-2rem))] swell:-translate-1/2 swell:rounded-sw-panel",
        showCloseButton && "swell:[&_.sw-dialog-title]:pr-9",
        surfaceClass(surface),
        className,
        !present && "swell:pointer-events-none",
      )}
    >
      <motion.div
        // 共享元素使用实际居中坐标，避免百分比平移与布局投影叠加。
        layoutId={reduced ? undefined : sharedLayoutId}
        initial={sharedLayoutId ? false : hidden}
        animate={
          sharedLayoutId
            ? { opacity: 1 }
            : side
              ? { opacity: 1, x: "0%", y: "0%" }
              : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
        }
        exit={hidden}
        transition={transition}
      >
        {children}
        {showCloseButton && (
          <RadixDialog.Close asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="关闭对话框"
              className="swell:absolute swell:top-2 swell:right-2"
            >
              <X aria-hidden="true" />
            </Button>
          </RadixDialog.Close>
        )}
      </motion.div>
    </Primitive.Content>
  );
  if (inPortal) return content;
  return (
    <Primitive.Portal forceMount container={container}>
      <Primitive.Overlay
        ref={overlayRef}
        asChild
        style={present ? undefined : { pointerEvents: "none" }}
      >
        <motion.div
          className="swell:fixed swell:inset-0 swell:z-50 swell:bg-sw-scrim swell:backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reduced ? { duration: 0 } : easeOut}
        />
      </Primitive.Overlay>
      {content}
    </Primitive.Portal>
  );
}
