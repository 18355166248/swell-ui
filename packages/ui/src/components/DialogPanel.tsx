import { X } from "lucide-react";
import { Button } from "./Button.js";
import * as RadixDialog from "@radix-ui/react-dialog";
import {
  AnimatePresence,
  motion,
  useComposedRefs,
  useIsPresent,
} from "motion/react";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  type RefObject,
  type ComponentProps,
} from "react";
import { easeOut, spring } from "../motion/presets.js";
import { useMotionPreference } from "../motion/useMotionPreference.js";
import { exitInteraction } from "../utils/exitInteraction.js";
import { cn } from "../utils/cn.js";

export const TriggerContext =
  createContext<RefObject<HTMLButtonElement | null> | null>(null);
export const OpenContext = createContext(false);

export type DialogContentProps = Omit<
  ComponentProps<typeof RadixDialog.Content>,
  "asChild" | "forceMount"
> & {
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

type PanelProps = DialogContentProps & { side?: keyof typeof sides };

export function DialogPanel(props: PanelProps) {
  const open = useContext(OpenContext);
  return (
    <AnimatePresence>
      {open && <PanelPortal key="dialog" {...props} />}
    </AnimatePresence>
  );
}

function PanelPortal({
  ref,
  onCloseAutoFocus,
  side,
  showCloseButton = false,
  container,
  className,
  children,
  ...props
}: PanelProps) {
  // AnimatePresence 保留上一次的 props，退场状态须从内部读取。
  const present = useIsPresent();
  const trigger = useContext(TriggerContext);
  const panel = useRef<HTMLDivElement>(null);
  const panelRef = useComposedRefs(ref, panel);
  const wasPresent = useRef(present);
  useLayoutEffect(() => {
    // 取消退场会复用 Radix FocusScope，不会再触发挂载聚焦。解除 inert 后在绘制前收回焦点。
    const reopening = present && !wasPresent.current;
    wasPresent.current = present;
    const node = panel.current;
    if (reopening && node && !node.contains(node.ownerDocument.activeElement)) {
      node.focus({ preventScroll: true });
    }
  }, [present]);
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
  const hidden = reduced
    ? { opacity: 0 }
    : side === "bottom"
      ? { y: "100%" }
      : side
        ? { x: side === "right" ? "100%" : "-100%" }
        : { opacity: 0, y: 10, scale: 0.96, filter: "blur(6px)" };
  return (
    <RadixDialog.Portal forceMount container={container}>
      <RadixDialog.Overlay
        asChild
        style={present ? undefined : { pointerEvents: "none" }}
      >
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
        ref={panelRef}
        style={
          present ? props.style : { ...props.style, pointerEvents: "none" }
        }
        {...(!present && exitInteraction)}
        onCloseAutoFocus={(event) => {
          if (onCloseAutoFocus) onCloseAutoFocus(event);
          else if (!present) event.preventDefault();
        }}
        data-side={side}
        className={cn(
          "sw-box swell:fixed swell:z-50 swell:overflow-auto swell:border swell:border-sw-line swell:bg-sw-surface swell:p-6 swell:text-sw-ink swell:shadow-sw-modal swell:outline-none",
          side
            ? sides[side]
            : "swell:top-1/2 swell:left-1/2 swell:max-h-[85dvh] swell:w-[min(28rem,calc(100%-2rem))] swell:-translate-1/2 swell:rounded-sw-panel",
          className,
          !present && "swell:pointer-events-none",
        )}
      >
        <motion.div
          initial={hidden}
          animate={
            side
              ? { opacity: 1, x: "0%", y: "0%" }
              : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
          }
          exit={hidden}
          transition={{ ...spring, opacity: easeOut, filter: easeOut }}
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
      </RadixDialog.Content>
    </RadixDialog.Portal>
  );
}
