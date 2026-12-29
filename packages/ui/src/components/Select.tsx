import * as RadixSelect from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { motion, useComposedRefs } from "motion/react";
import {
  useEffect,
  useState,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import { easeOut, spring } from "../motion/presets.js";
import { useMotionPreference } from "../motion/useMotionPreference.js";
import { exitInteraction } from "../utils/exitInteraction.js";
import { cn } from "../utils/cn.js";

export type SelectProps = Omit<RadixSelect.SelectProps, "children"> &
  Pick<
    ComponentProps<typeof RadixSelect.Trigger>,
    | "aria-label"
    | "aria-labelledby"
    | "aria-describedby"
    | "aria-invalid"
    | "id"
    | "className"
    | "ref"
  > & {
    options: readonly { value: string; label: string; disabled?: boolean }[];
    placeholder?: ReactNode;
    container?: RadixSelect.SelectPortalProps["container"];
  };

export function Select({
  options,
  placeholder,
  container,
  className,
  ref,
  id,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  open,
  defaultOpen = false,
  onOpenChange,
  ...props
}: SelectProps) {
  const [internal, setInternal] = useState(defaultOpen);
  const visible = open ?? internal;
  const reduced = useMotionPreference();
  const [mounted, setMounted] = useState(visible);
  const trigger = useRef<HTMLButtonElement>(null);
  const triggerRef = useComposedRefs(ref, trigger);
  const list = useRef<HTMLDivElement>(null);
  const exiting = mounted && !visible;
  useEffect(() => {
    if (visible) setMounted(true);
  }, [visible]);

  useEffect(() => {
    // 退出时立即交还焦点。快速重开会复用原列表，Radix 不会再次执行挂载时的聚焦。
    if (exiting) {
      trigger.current?.focus({ preventScroll: true });
      return;
    }
    const panel = list.current;
    if (!panel || panel.ownerDocument.activeElement !== trigger.current) return;
    const selected = panel.querySelector<HTMLElement>(
      '[role="option"][data-state="checked"]:not([data-disabled])',
    );
    const target =
      selected ??
      panel.querySelector<HTMLElement>('[role="option"]:not([data-disabled])');
    target?.focus({ preventScroll: true });
  }, [exiting]);

  const viewport = (
    <RadixSelect.Viewport className="swell:p-1">
      {options.map(({ value, label, disabled }) => (
        <RadixSelect.Item
          key={value}
          value={value}
          disabled={disabled}
          className="swell:flex swell:cursor-default swell:items-center swell:justify-between swell:gap-4 swell:rounded-md swell:px-2.5 swell:py-2 swell:text-sm swell:select-none swell:data-highlighted:bg-sw-soft swell:data-highlighted:outline-solid swell:data-highlighted:outline-2 swell:data-highlighted:-outline-offset-2 swell:data-highlighted:outline-sw-accent swell:data-disabled:opacity-45"
        >
          <RadixSelect.ItemText>{label}</RadixSelect.ItemText>
          <RadixSelect.ItemIndicator className="swell:inline-flex swell:text-sw-accent">
            <Check size={16} />
          </RadixSelect.ItemIndicator>
        </RadixSelect.Item>
      ))}
    </RadixSelect.Viewport>
  );

  return (
    <RadixSelect.Root
      {...props}
      open={visible}
      onOpenChange={(next) => {
        if (open === undefined) setInternal(next);
        onOpenChange?.(next);
      }}
    >
      {/* forceMount 期间 Radix 仍隐藏列表外的节点，保留触发器供退场时读屏聚焦。 */}
      <RadixSelect.Trigger
        data-radix-aria-hidden-exclude={visible || mounted ? "" : undefined}
        ref={triggerRef}
        id={id}
        aria-label={label}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-invalid={invalid}
        className={cn(
          "sw-control swell:inline-flex swell:h-10 swell:items-center swell:justify-between swell:gap-4 swell:rounded-sw-control swell:border swell:border-sw-line swell:bg-sw-surface swell:px-3 swell:text-sm swell:text-sw-ink swell:data-placeholder:text-sw-muted swell:disabled:opacity-55",
          className,
        )}
      >
        <RadixSelect.Value placeholder={placeholder} />
        <RadixSelect.Icon asChild>
          <ChevronDown size={16} />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal container={container}>
        {/* 退场结束后交还 Radix 的离屏选项列表，保留关闭时的键盘检索和原生表单值。 */}
        <RadixSelect.Content
          position="popper"
          sideOffset={6}
          collisionPadding={8}
          forceMount={mounted || undefined}
          asChild={visible || mounted}
          {...(exiting && exitInteraction)}
          onCloseAutoFocus={(event) => {
            // 动画期间用户可能已移到下一控件，卸载时不再抢焦点。
            if (exiting) event.preventDefault();
          }}
          className={cn(
            "sw-box swell:z-50 swell:max-h-[var(--radix-select-content-available-height)] swell:min-w-[var(--radix-select-trigger-width)] swell:origin-[var(--radix-select-content-transform-origin)] swell:overflow-hidden swell:rounded-sw-control swell:border swell:border-sw-line swell:bg-sw-surface swell:text-sw-ink swell:shadow-sw-raised",
            exiting && "swell:pointer-events-none",
          )}
        >
          {visible || mounted ? (
            <motion.div
              ref={list}
              style={exiting ? { pointerEvents: "none" } : undefined}
              initial={reduced ? false : "closed"}
              animate={visible ? "open" : "closed"}
              variants={{
                open: { opacity: 1, scale: 1, filter: "blur(0px)" },
                closed: {
                  opacity: 0,
                  scale: reduced ? 1 : 0.96,
                  filter: reduced ? "none" : "blur(4px)",
                },
              }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { ...spring, opacity: easeOut, filter: easeOut }
              }
              onAnimationComplete={(state) => {
                if (state === "closed" && !visible) setMounted(false);
              }}
            >
              {viewport}
            </motion.div>
          ) : (
            viewport
          )}
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}
