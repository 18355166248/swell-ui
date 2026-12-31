import { Check, ChevronDown, X } from "lucide-react";
import { useComposedRefs } from "motion/react";
import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "../../utils/cn.js";
import { Popover, PopoverAnchor, PopoverContent } from "../Popover.js";
import type { Surface } from "../Layer.js";
import { useFieldControl, fieldWrapperBorder } from "./FieldContext.js";

export type ComboboxOption = {
  value: string;
  label: string;
  disabled?: boolean;
};
type Selection<T> = {
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
};
export type ComboboxProps = Omit<
  ComponentProps<"input">,
  | "type"
  | "value"
  | "defaultValue"
  | "multiple"
  | "onChange"
  | "size"
  | "children"
  | "readOnly"
> & {
  options: readonly ComboboxOption[];
  surface?: Surface;
  empty?: ReactNode;
  clearable?: boolean;
} & (
    | ({ multiple?: false } & Selection<string>)
    | ({ multiple: true } & Selection<string[]>)
  );

// 仅服务端输出和水合首帧需要原生校验，普通客户端渲染直接使用自定义提示。
const subscribe = () => () => {};
function RequiredFallback({ form }: { form?: string }) {
  const server = useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  );
  if (!server) return null;
  // hidden 和 readOnly 输入不参与约束校验。单个空选项不会随搜索文字改变，也不提交额外字段。
  return (
    <select
      form={form}
      required
      tabIndex={-1}
      aria-label="请选择一项"
      className="swell:sr-only"
    >
      <option value="">请选择一项</option>
    </select>
  );
}

export function Combobox({
  options,
  surface = "default",
  empty = "无匹配结果",
  clearable = true,
  className,
  multiple,
  value,
  defaultValue,
  onValueChange,
  placeholder = "搜索选项",
  name,
  required,
  disabled,
  ref,
  onKeyDown,
  onFocus,
  onClick,
  onBlur,
  ...props
}: ComboboxProps) {
  const { controlProps, invalid } = useFieldControl(props);
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const inputRef = useComposedRefs(ref, input);
  const anchor = useRef<HTMLDivElement>(null);
  const [internal, setInternal] = useState(defaultValue);
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState<string>();
  const open = expanded && !disabled;
  const current = value ?? internal;
  const selected = Array.isArray(current) ? current : current ? [current] : [];
  // 隐藏输入负责提交，搜索框仅承载真实选值的校验结果和浏览器聚焦。
  const missing = required && !selected.length;
  useLayoutEffect(() => {
    if (!missing) return;
    const node = input.current;
    node?.setCustomValidity("请选择一项");
    return () => node?.setCustomValidity("");
  }, [missing]);
  const labels = selected
    .map((key) => options.find((item) => item.value === key)?.label ?? key)
    .join("、");
  const search = query.trim().toLowerCase();
  const filtered = options.filter((item) =>
    item.label.toLowerCase().includes(search),
  );
  const enabled = filtered.filter((item) => !item.disabled);
  const active = enabled.find((item) => item.value === highlight);
  const activeId =
    open && active ? listId + "-" + filtered.indexOf(active) : undefined;
  // Portal 可能晚于按键处理挂载，筛选回填也会让同一项换位置。
  const revealActive = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node || node.id !== activeId) return;
      // Radix 定位后才会写入列表可用高度，挂载当帧滚动可能仍无溢出。
      const frame = requestAnimationFrame(() => {
        node.scrollIntoView?.({ block: "nearest" });
      });
      return () => cancelAnimationFrame(frame);
    },
    [activeId],
  );
  function close() {
    setExpanded(false);
    setQuery("");
    setHighlight(undefined);
  }
  function choose(item?: ComboboxOption) {
    if (disabled || item?.disabled) return;
    if (multiple) {
      const next = !item
        ? []
        : selected.includes(item.value)
          ? selected.filter((key) => key !== item.value)
          : [...selected, item.value];
      if (value === undefined) setInternal(next);
      onValueChange?.(next);
      setQuery("");
    } else {
      const next = item?.value ?? "";
      if (value === undefined) setInternal(next);
      onValueChange?.(next);
      close();
    }
  }
  return (
    <Popover
      open={open}
      onOpenChange={(next) => (next ? setExpanded(true) : close())}
    >
      <PopoverAnchor asChild>
        <div
          ref={anchor}
          className={cn(
            "sw-box swell:flex swell:min-w-0 swell:items-center swell:rounded-sw-control swell:border swell:bg-sw-surface swell:pl-3 swell:pr-2 swell:pointer-coarse:pr-0 swell:text-sm swell:text-sw-ink",
            invalid ? fieldWrapperBorder.invalid : fieldWrapperBorder.normal,
            disabled && "swell:opacity-55",
            className,
          )}
        >
          {name &&
            selected.map((key) => (
              <input
                key={key}
                type="hidden"
                name={name}
                form={props.form}
                value={key}
                disabled={disabled}
              />
            ))}
          <input
            autoComplete="off"
            {...props}
            {...controlProps}
            ref={inputRef}
            disabled={disabled}
            role="combobox"
            aria-required={required ?? props["aria-required"]}
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-activedescendant={activeId}
            className="sw-control swell:h-10 swell:min-w-0 swell:flex-1 swell:cursor-text swell:truncate swell:placeholder:text-sw-muted swell:focus-visible:outline-none swell:pointer-coarse:min-h-11"
            value={open ? query : labels}
            placeholder={labels || placeholder}
            onFocus={(event) => {
              onFocus?.(event);
              if (!event.defaultPrevented) setExpanded(true);
            }}
            onClick={(event) => {
              onClick?.(event);
              if (!event.defaultPrevented) setExpanded(true);
            }}
            onBlur={(event) => {
              onBlur?.(event);
              if (!anchor.current?.contains(event.relatedTarget)) close();
            }}
            onChange={(event) => {
              setQuery(event.currentTarget.value);
              setExpanded(true);
              setHighlight(undefined);
            }}
            onKeyDown={(event) => {
              onKeyDown?.(event);
              if (event.defaultPrevented || event.nativeEvent.isComposing)
                return;
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                setExpanded(true);
                if (!enabled.length) return;
                const step = event.key === "ArrowDown" ? 1 : -1;
                const index = active
                  ? enabled.indexOf(active)
                  : step > 0
                    ? -1
                    : 0;
                const next =
                  enabled[(index + step + enabled.length) % enabled.length];
                setHighlight(next.value);
              } else if (event.key === "Enter" && open) {
                event.preventDefault();
                if (active || enabled[0]) choose(active ?? enabled[0]);
              } else if (event.key === "Escape" && open) {
                event.preventDefault();
                close();
              }
            }}
          />
          {missing && !disabled && <RequiredFallback form={props.form} />}
          {clearable && selected.length > 0 && !disabled && (
            <button
              type="button"
              aria-label="清空选择"
              className="sw-control swell:grid swell:size-7 swell:place-items-center swell:rounded-full swell:text-sw-muted swell:hover:bg-sw-soft swell:pointer-coarse:size-11"
              onMouseDown={(event) => event.preventDefault()}
              onBlur={(event) => {
                if (!anchor.current?.contains(event.relatedTarget)) close();
              }}
              onClick={() => {
                input.current?.focus();
                choose();
                setHighlight(undefined);
              }}
            >
              <X size={15} aria-hidden />
            </button>
          )}
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled}
            aria-label={open ? "收起选项" : "展开选项"}
            className="sw-control swell:grid swell:size-6 swell:place-items-center swell:text-sw-muted swell:pointer-coarse:size-11"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              if (open) close();
              else if (!disabled) {
                input.current?.focus();
                setExpanded(true);
              }
            }}
          >
            <ChevronDown size={16} aria-hidden />
          </button>
        </div>
      </PopoverAnchor>
      <PopoverContent
        role="listbox"
        id={listId}
        aria-label={props["aria-label"] ?? placeholder}
        aria-multiselectable={multiple || undefined}
        surface={surface}
        disableExitAnimation
        className="swell:w-[var(--radix-popover-trigger-width)] swell:max-h-[min(16rem,var(--radix-popover-content-available-height))] swell:rounded-sw-control swell:p-1"
        onOpenAutoFocus={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => event.preventDefault()}
        onInteractOutside={(event) => {
          if (anchor.current?.contains(event.target as Node))
            event.preventDefault();
        }}
      >
        {filtered.length ? (
          filtered.map((item, index) => (
            <div
              key={item.value}
              role="option"
              ref={active === item ? revealActive : undefined}
              id={listId + "-" + index}
              aria-selected={selected.includes(item.value)}
              aria-disabled={item.disabled}
              data-highlighted={active === item}
              className="swell:flex swell:min-h-9 swell:cursor-pointer swell:items-center swell:justify-between swell:gap-2 swell:rounded-md swell:px-2 swell:data-[highlighted=true]:bg-sw-soft swell:aria-disabled:cursor-not-allowed swell:aria-disabled:opacity-50 swell:pointer-coarse:min-h-11"
              onPointerMove={() => {
                if (!item.disabled) setHighlight(item.value);
              }}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(item)}
            >
              {item.label}
              {selected.includes(item.value) && <Check size={16} aria-hidden />}
            </div>
          ))
        ) : (
          <div
            role="status"
            className="swell:p-3 swell:text-center swell:text-sw-muted"
          >
            {empty}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
