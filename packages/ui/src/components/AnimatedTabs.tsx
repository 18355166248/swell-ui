import { LayoutGroup, motion } from "motion/react";
import { useId, type ReactNode } from "react";
import { spring } from "../motion/presets.js";
import { cn } from "../utils/cn.js";

export type AnimatedTabsProps<T extends string = string> = {
  items: readonly { value: T; label: ReactNode }[];
  value: T;
  onValueChange: (value: T) => void;
  "aria-label": string;
  className?: string;
};

// 分段筛选器可以控制多个区域，使用按下态按钮，无需宿主额外绑定 tabpanel。
export function AnimatedTabs<T extends string>({
  items,
  value,
  onValueChange,
  className,
  "aria-label": label,
}: AnimatedTabsProps<T>) {
  const id = useId();
  return (
    <LayoutGroup id={id}>
      <div
        role="group"
        aria-label={label}
        className={cn(
          "sw-tabs swell:inline-flex swell:items-center swell:rounded-full swell:p-1",
          className,
        )}
      >
        {items.map((item, index) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={item.value === value}
            className="sw-control swell:relative swell:rounded-full swell:px-4 swell:py-2 swell:text-sm swell:whitespace-nowrap"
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
      </div>
    </LayoutGroup>
  );
}
