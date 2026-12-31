import { motion, useComposedRefs } from "motion/react";
import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import { spring } from "../../motion/presets.js";
import { useMotionPreference } from "../../motion/useMotionPreference.js";
import { cn } from "../../utils/cn.js";

export type TabsProps = Omit<ComponentProps<"div">, "defaultValue"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: "horizontal" | "vertical";
};
const Context = createContext<{
  id: string;
  value?: string;
  select: (value: string) => void;
  orientation: "horizontal" | "vertical";
} | null>(null);

export function Tabs({
  value,
  defaultValue,
  onValueChange,
  orientation = "horizontal",
  ...props
}: TabsProps) {
  const id = useId();
  const [internal, setInternal] = useState(defaultValue);
  function select(next: string) {
    if (value === undefined) setInternal(next);
    if (next !== (value ?? internal)) onValueChange?.(next);
  }
  return (
    <Context.Provider
      value={{ id, value: value ?? internal, select, orientation }}
    >
      <div {...props} />
    </Context.Provider>
  );
}
function tabButtons(list: HTMLDivElement) {
  return Array.from(list.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
}

function syncTabStop(list: HTMLDivElement) {
  const items = tabButtons(list);
  const stop =
    items.find(
      (item) => !item.disabled && item.getAttribute("aria-selected") === "true",
    ) ?? items.find((item) => !item.disabled);
  for (const item of items) {
    const index = item === stop ? 0 : -1;
    if (item.tabIndex !== index) item.tabIndex = index;
  }
}

export function TabsList({
  ref,
  className,
  onKeyDown,
  ...props
}: ComponentProps<"div">) {
  const { orientation } = useContext(Context)!;
  const vertical = orientation === "vertical";
  const list = useRef<HTMLDivElement>(null);
  const listRef = useComposedRefs(ref, list);
  // 以实际挂载顺序为准，子组件独立增删或禁用标签也要保留一个键盘入口。
  useLayoutEffect(() => syncTabStop(list.current!));
  useLayoutEffect(() => {
    const node = list.current!;
    const observer = new MutationObserver(() => syncTabStop(node));
    observer.observe(node, {
      childList: true,
      subtree: true,
      attributeFilter: ["disabled"],
    });
    return () => observer.disconnect();
  }, []);
  return (
    <div
      {...props}
      ref={listRef}
      role="tablist"
      aria-orientation={orientation}
      className={cn(
        "swell:flex swell:gap-4 swell:border-sw-line",
        vertical ? "swell:flex-col swell:border-r" : "swell:border-b",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        const tabs = tabButtons(event.currentTarget).filter(
          (item) => !item.disabled,
        );
        const index = tabs.indexOf(event.target as HTMLButtonElement);
        if (index < 0) return;
        const next =
          event.key === "Home"
            ? 0
            : event.key === "End"
              ? tabs.length - 1
              : event.key === (vertical ? "ArrowDown" : "ArrowRight")
                ? index + 1
                : event.key === (vertical ? "ArrowUp" : "ArrowLeft")
                  ? index - 1
                  : null;
        if (next === null) return;
        event.preventDefault();
        const target = tabs[(next + tabs.length) % tabs.length];
        target.focus();
        target.click();
      }}
    />
  );
}
export type TabsTriggerProps = Omit<ComponentProps<"button">, "value"> & {
  value: string;
};
export function TabsTrigger({
  value,
  children,
  className,
  onClick,
  ...props
}: TabsTriggerProps) {
  const tabs = useContext(Context)!;
  const reduced = useMotionPreference();
  const active = value === tabs.value;
  return (
    <button
      type="button"
      {...props}
      role="tab"
      id={tabs.id + "-tab-" + encodeURIComponent(value)}
      aria-controls={tabs.id + "-panel-" + encodeURIComponent(value)}
      aria-selected={active}
      tabIndex={active && !props.disabled ? 0 : -1}
      className={cn(
        "sw-control swell:relative swell:px-1 swell:py-2 swell:text-sm swell:font-medium swell:text-sw-muted swell:aria-selected:text-sw-accent swell:disabled:opacity-40",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) tabs.select(value);
      }}
    >
      {children}
      {active && (
        <motion.span
          aria-hidden
          layoutId={reduced ? undefined : tabs.id}
          transition={spring}
          className={cn(
            "swell:absolute swell:rounded-full swell:bg-current",
            tabs.orientation === "horizontal"
              ? "swell:inset-x-0 swell:bottom-0 swell:h-0.5"
              : "swell:inset-y-0 swell:right-0 swell:w-0.5",
          )}
        />
      )}
    </button>
  );
}
export type TabsContentProps = ComponentProps<"div"> & { value: string };
export function TabsContent({ value, ...props }: TabsContentProps) {
  const tabs = useContext(Context)!;
  return (
    <div
      tabIndex={0}
      {...props}
      role="tabpanel"
      id={tabs.id + "-panel-" + encodeURIComponent(value)}
      aria-labelledby={tabs.id + "-tab-" + encodeURIComponent(value)}
      hidden={value !== tabs.value}
      style={
        value === tabs.value ? props.style : { ...props.style, display: "none" }
      }
    />
  );
}
