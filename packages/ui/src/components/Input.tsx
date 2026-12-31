import { useFieldControl } from "./admin/FieldContext.js";
import { X } from "lucide-react";
import { AnimatePresence, motion, type AnimationOptions } from "motion/react";
import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { easeOut } from "../motion/presets.js";
import { useMotionPreference } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";

export type InputProps = Omit<ComponentProps<"input">, "size" | "prefix"> & {
  size?: "xs" | "sm" | "md" | "lg";
  prefix?: ReactNode;
  suffix?: ReactNode;
  clearable?: boolean;
  error?: boolean;
};

const sizes = {
  xs: "swell:h-6 swell:gap-1 swell:px-2 swell:text-xs",
  sm: "swell:h-8 swell:px-2 swell:text-xs",
  md: "swell:h-10 swell:px-3 swell:text-sm",
  lg: "swell:h-12 swell:px-4 swell:text-base",
};

export function Input({
  size = "md",
  prefix,
  suffix,
  clearable,
  error,
  ref,
  className,
  value,
  defaultValue,
  onChange,
  disabled,
  readOnly,
  ...props
}: InputProps) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);
  const fieldProps = useFieldControl(props);
  const reduced = useMotionPreference();
  const shake = {
    duration: reduced ? 0 : 0.26,
    reduceMotion: reduced,
  } satisfies AnimationOptions;
  const [filled, setFilled] = useState(() => !!String(defaultValue ?? ""));
  const canClear =
    clearable &&
    !disabled &&
    !readOnly &&
    (value === undefined ? filled : !!String(value));

  useEffect(() => {
    const field = input.current;
    const form = field?.form;
    if (!field || !form || !clearable || value !== undefined) return;
    // reset 事件先于浏览器恢复默认值，下一微任务再同步清除按钮。
    const reset = () => queueMicrotask(() => setFilled(!!field.value));
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, [clearable, value, props.form]);

  function clear() {
    const field = input.current;
    if (!field || field.disabled || field.readOnly || !field.value) return;
    // 通过原生 setter 和 input 事件走 React 的 onChange，受控值仍由宿主决定。
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )!.set!.call(field, "");
    field.dispatchEvent(new Event("input", { bubbles: true }));
    field.focus();
  }
  return (
    <motion.span
      data-size={size}
      className={cn(
        "sw-box sw-input swell:inline-flex swell:min-w-0 swell:items-center swell:gap-2 swell:rounded-sw-control swell:border swell:bg-sw-surface swell:text-sw-muted swell:transition-colors",
        sizes[size],
        error
          ? "swell:border-sw-danger swell:focus-within:outline-2 swell:focus-within:outline-offset-2 swell:focus-within:outline-sw-accent"
          : "swell:border-sw-line swell:focus-within:border-sw-accent",
        disabled && "swell:opacity-55",
        className,
      )}
      initial={false}
      animate={{ x: error && !reduced ? [0, -3, 3, -2, 1, 0] : 0 }}
      transition={shake}
    >
      {prefix != null && typeof prefix !== "boolean" && (
        <span className="sw-input-prefix swell:inline-flex swell:shrink-0">
          {prefix}
        </span>
      )}
      <input
        {...props}
        {...fieldProps}
        ref={input}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={
          error || (fieldProps["aria-invalid"] ?? props["aria-invalid"])
        }
        className="sw-control sw-input-field swell:h-full swell:min-w-0 swell:flex-1 swell:cursor-text swell:text-sw-ink swell:placeholder:text-sw-muted swell:focus-visible:outline-none"
        onChange={(event) => {
          if (value === undefined) setFilled(!!event.currentTarget.value);
          onChange?.(event);
        }}
      />
      <AnimatePresence initial={false}>
        {canClear && (
          <motion.button
            type="button"
            aria-label="清除输入"
            className="sw-control sw-input-clear swell:inline-flex swell:shrink-0 swell:rounded-full swell:p-0.5 swell:hover:bg-sw-soft swell:hover:text-sw-ink"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={reduced ? { duration: 0 } : easeOut}
            onMouseDown={(event) => event.preventDefault()}
            onClick={clear}
          >
            <X size={15} aria-hidden />
          </motion.button>
        )}
      </AnimatePresence>
      {suffix != null && typeof suffix !== "boolean" && (
        <span className="sw-input-suffix swell:inline-flex swell:shrink-0">
          {suffix}
        </span>
      )}
    </motion.span>
  );
}
