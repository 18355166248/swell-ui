import { useFieldControl } from "./admin/FieldContext.js";
import * as RadixSelect from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { motion, useComposedRefs } from "motion/react";
import {
  createContext,
  useContext,
  type RefObject,
  useEffect,
  useState,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import { easeOut, spring } from "../motion/presets.js";
import { useMotionPreference } from "../motion/useMotionPreference.js";
import { exitInteraction } from "../utils/exitInteraction.js";
import {
  surfaceClass,
  useLayerCloseAutoFocus,
  type LayerProps,
} from "./Layer.js";
import { cn } from "../utils/cn.js";

const sizes = {
  xs: "swell:h-6 swell:px-2 swell:gap-1 swell:text-xs",
  sm: "swell:h-8 swell:px-2 swell:gap-2 swell:text-xs",
  md: "swell:h-10 swell:px-3 swell:gap-4 swell:text-sm",
  lg: "swell:h-12 swell:px-4 swell:gap-4 swell:text-base",
};

export type SelectProps = RadixSelect.SelectProps &
  LayerProps & { size?: keyof typeof sizes } & Pick<
    ComponentProps<typeof RadixSelect.Trigger>,
    | "aria-label"
    | "aria-labelledby"
    | "aria-describedby"
    | "aria-invalid"
    | "id"
    | "className"
    | "ref"
  > & {
    options?: readonly { value: string; label: string; disabled?: boolean }[];
    placeholder?: ReactNode;
    container?: RadixSelect.SelectPortalProps["container"];
  };

const SelectContext = createContext<{
  visible: boolean;
  mounted: boolean;
  setMounted: (mounted: boolean) => void;
  trigger: RefObject<HTMLButtonElement | null>;
} | null>(null);

export function Select({
  options,
  size,
  surface,
  disableExitAnimation,
  children,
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
  const [mounted, setMounted] = useState(visible);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (visible) setMounted(true);
  }, [visible]);

  return (
    <RadixSelect.Root
      {...props}
      open={visible}
      onOpenChange={(next) => {
        if (open === undefined) setInternal(next);
        onOpenChange?.(next);
      }}
    >
      <SelectContext.Provider value={{ visible, mounted, setMounted, trigger }}>
        {options === undefined ? (
          children
        ) : (
          <>
            <SelectTrigger
              size={size}
              ref={ref}
              id={id}
              aria-label={label}
              aria-labelledby={labelledBy}
              aria-describedby={describedBy}
              aria-invalid={invalid}
              className={className}
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent
              container={container}
              surface={surface}
              disableExitAnimation={disableExitAnimation}
            >
              {options.map(({ value, label, disabled }) => (
                <SelectItem key={value} value={value} disabled={disabled}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </>
        )}
      </SelectContext.Provider>
    </RadixSelect.Root>
  );
}

export const SelectValue = RadixSelect.Value;
export const SelectGroup = RadixSelect.Group;

export type SelectTriggerProps = Omit<
  ComponentProps<typeof RadixSelect.Trigger>,
  "asChild"
> & { size?: keyof typeof sizes };
export function SelectTrigger({
  size = "md",
  ref,
  className,
  children,
  ...props
}: SelectTriggerProps) {
  const { visible, mounted, trigger } = useContext(SelectContext)!;
  const triggerRef = useComposedRefs(ref, trigger);
  const { controlProps, invalid } = useFieldControl(props);
  return (
    <RadixSelect.Trigger
      // forceMount 期间保留触发器供退场时读屏聚焦。
      data-radix-aria-hidden-exclude={visible || mounted ? "" : undefined}
      ref={triggerRef}
      data-size={size}
      {...props}
      {...controlProps}
      className={cn(
        "sw-control sw-select-trigger swell:inline-flex swell:min-w-0 swell:max-w-full swell:items-center swell:justify-between swell:rounded-sw-control swell:border swell:bg-sw-surface swell:text-sw-ink swell:data-placeholder:text-sw-muted swell:disabled:opacity-55",
        sizes[size],
        invalid
          ? "swell:border-sw-danger swell:focus:outline-solid swell:focus:outline-2 swell:focus:outline-offset-2 swell:focus:outline-sw-accent"
          : "swell:border-sw-line",
        className,
      )}
    >
      <span className="sw-select-value swell:min-w-0 swell:truncate">
        {children}
      </span>
      <RadixSelect.Icon asChild>
        <ChevronDown
          className="sw-select-icon swell:shrink-0"
          size={size === "xs" ? 12 : 16}
        />
      </RadixSelect.Icon>
    </RadixSelect.Trigger>
  );
}

export type SelectContentProps = Omit<
  ComponentProps<typeof RadixSelect.Content>,
  "asChild" | "forceMount"
> &
  LayerProps & {
    container?: RadixSelect.SelectPortalProps["container"];
  };

export function SelectContent({
  surface = "default",
  disableExitAnimation,
  children,
  container,
  className,
  onCloseAutoFocus,
  ...props
}: SelectContentProps) {
  const { visible, mounted, setMounted, trigger } = useContext(SelectContext)!;
  const closeAutoFocus = useLayerCloseAutoFocus(
    visible,
    disableExitAnimation,
    onCloseAutoFocus,
  );
  const reduced = useMotionPreference();
  const transition = reduced
    ? { duration: 0 }
    : { ...spring, opacity: easeOut, filter: easeOut, reduceMotion: false };
  const list = useRef<HTMLDivElement>(null);
  // 跳过退场仍须交还 Radix 的离屏选项，保留表单值和键盘检索。
  const exiting = mounted && !visible && !disableExitAnimation;
  useEffect(() => {
    if (disableExitAnimation && !visible) setMounted(false);
  }, [disableExitAnimation, visible, setMounted]);
  useEffect(() => {
    // 退出时立即交还焦点。快速重开会复用原列表，Radix 不会再次执行挂载时的聚焦。
    if (exiting) {
      if (!onCloseAutoFocus) trigger.current?.focus({ preventScroll: true });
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
  }, [exiting, trigger, onCloseAutoFocus]);

  const viewport = (
    <RadixSelect.Viewport
      className="swell:min-w-0 swell:p-1"
      onKeyDown={(event) => {
        // 等 Radix Item 完成选值再取消 Enter 的默认点击，避免焦点返回触发器后重开。
        if (
          event.key === "Enter" &&
          event.target instanceof Element &&
          event.target.getAttribute("role") === "option"
        ) {
          event.preventDefault();
        }
      }}
    >
      {children}
    </RadixSelect.Viewport>
  );
  return (
    <RadixSelect.Portal container={container}>
      {/* 退场结束后交还 Radix 的离屏选项列表，保留关闭时的键盘检索和原生表单值。 */}
      <RadixSelect.Content
        position="popper"
        sideOffset={6}
        collisionPadding={8}
        {...props}
        data-surface={surface}
        forceMount={exiting || undefined}
        asChild={visible || exiting}
        {...(exiting && exitInteraction)}
        onCloseAutoFocus={(event) => closeAutoFocus(event, exiting)}
        className={cn(
          "sw-box swell:z-50 swell:max-h-[var(--radix-select-content-available-height)] swell:min-w-[min(var(--radix-select-trigger-width,0px),var(--radix-select-content-available-width,calc(100vw-1rem)))] swell:max-w-[var(--radix-select-content-available-width,calc(100vw-1rem))] swell:wrap-anywhere swell:origin-[var(--radix-select-content-transform-origin)] swell:overflow-hidden swell:rounded-sw-control swell:border swell:border-sw-line swell:bg-sw-surface swell:text-sw-ink swell:shadow-sw-raised",
          surfaceClass(surface),
          className,
          exiting && "swell:pointer-events-none",
        )}
      >
        {visible || exiting ? (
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
            transition={transition}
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
  );
}

export function SelectItem({
  children,
  className,
  ...props
}: Omit<ComponentProps<typeof RadixSelect.Item>, "asChild">) {
  return (
    <RadixSelect.Item
      {...props}
      className={cn(
        "swell:flex swell:min-w-0 swell:wrap-anywhere swell:[&>span]:min-w-0 swell:cursor-default swell:items-center swell:justify-between swell:gap-4 swell:rounded-md swell:px-2.5 swell:py-2 swell:text-sm swell:select-none swell:data-highlighted:bg-sw-soft swell:data-highlighted:outline-solid swell:data-highlighted:outline-2 swell:data-highlighted:-outline-offset-2 swell:data-highlighted:outline-sw-accent swell:data-disabled:opacity-45",
        className,
      )}
    >
      <RadixSelect.ItemText>{children}</RadixSelect.ItemText>
      <RadixSelect.ItemIndicator className="swell:inline-flex swell:shrink-0 swell:text-sw-accent">
        <Check size={16} />
      </RadixSelect.ItemIndicator>
    </RadixSelect.Item>
  );
}

export function SelectLabel({
  className,
  ...props
}: ComponentProps<typeof RadixSelect.Label>) {
  return (
    <RadixSelect.Label
      {...props}
      className={cn(
        "swell:px-2.5 swell:py-1.5 swell:text-xs swell:font-medium swell:text-sw-muted",
        className,
      )}
    />
  );
}

export function SelectSeparator({
  className,
  ...props
}: ComponentProps<typeof RadixSelect.Separator>) {
  return (
    <RadixSelect.Separator
      {...props}
      className={cn("swell:my-1 swell:h-px swell:bg-sw-line", className)}
    />
  );
}
