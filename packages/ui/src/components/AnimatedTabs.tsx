import { LayoutGroup, motion } from "motion/react";
import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { spring } from "../motion/presets.js";
import { cn } from "../utils/cn.js";

export type AnimatedTabsProps<T extends string = string> = {
  items: readonly { value: T; label: ReactNode }[];
  value: T;
  onValueChange: (value: T) => void;
  "aria-label": string;
  className?: string;
};

// 仅滚动分段栏，避免受控选中项在挂载时带动整页滚动。
function reveal(button: HTMLButtonElement) {
  const group = button.parentElement;
  if (!group || group.scrollWidth <= group.clientWidth) return;
  const { left, right } = group.getBoundingClientRect();
  const rect = button.getBoundingClientRect();
  if (rect.left < left + 4) group.scrollLeft += rect.left - left - 4;
  else if (rect.right > right - 4) group.scrollLeft += rect.right - right + 4;
}

// 分段筛选器可以控制多个区域，使用按下态按钮，无需宿主额外绑定 tabpanel。
export function AnimatedTabs<T extends string>({
  items,
  value,
  onValueChange,
  className,
  "aria-label": label,
}: AnimatedTabsProps<T>) {
  const id = useId();
  const group = useRef<HTMLDivElement>(null);
  const selected = useRef<HTMLButtonElement>(null);
  const previousValue = useRef(value);
  // Tab 导航只改变焦点。被动重排时保留当前焦点，主动切换时跟随选中值。
  function revealCurrent(preferFocus: boolean) {
    const focused = preferFocus
      ? group.current?.querySelector<HTMLButtonElement>(":scope > button:focus")
      : null;
    const target = focused ?? selected.current;
    if (target) reveal(target);
  }
  useLayoutEffect(() => {
    revealCurrent(previousValue.current === value);
    previousValue.current = value;
  }, [items, value]);
  useLayoutEffect(() => {
    // 视口或父布局变窄时，选中值和选项都可能保持不变。
    if (!group.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => revealCurrent(true));
    observer.observe(group.current);
    return () => observer.disconnect();
  }, []);
  return (
    <LayoutGroup id={id}>
      <motion.div
        ref={group}
        layoutScroll
        role="group"
        aria-label={label}
        className={cn(
          "sw-box sw-tabs swell:inline-flex swell:min-w-0 swell:max-w-full swell:overflow-x-auto swell:[scrollbar-width:none] swell:[&::-webkit-scrollbar]:hidden swell:items-center swell:rounded-full swell:p-1",
          className,
        )}
      >
        {items.map((item, index) => (
          <button
            key={item.value}
            ref={item.value === value ? selected : undefined}
            onFocus={(event) => reveal(event.currentTarget)}
            type="button"
            aria-pressed={item.value === value}
            className="sw-control swell:relative swell:shrink-0 swell:focus-visible:outline-offset-1 swell:rounded-full swell:px-4 swell:py-2 swell:text-sm swell:whitespace-nowrap"
            onClick={() => onValueChange(item.value)}
            onKeyDown={(event) => {
              const keys: Record<string, number> = {
                ArrowLeft: index - 1,
                ArrowRight: index + 1,
                Home: 0,
                End: items.length - 1,
              };
              if (!Object.hasOwn(keys, event.key)) return;
              event.preventDefault();
              const next = (keys[event.key] + items.length) % items.length;
              const button =
                event.currentTarget.parentElement?.querySelectorAll("button")[
                  next
                ];
              button?.focus();
              onValueChange(items[next].value);
            }}
          >
            {item.value === value && (
              <motion.span
                aria-hidden="true"
                layoutId="sw-indicator"
                transition={spring}
                className="sw-indicator swell:absolute swell:inset-0 swell:rounded-full"
              />
            )}
            <span className="swell:relative swell:inline-flex swell:items-center swell:gap-2">
              {item.label}
            </span>
          </button>
        ))}
      </motion.div>
    </LayoutGroup>
  );
}
