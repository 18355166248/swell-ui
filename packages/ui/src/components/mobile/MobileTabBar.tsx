import { LayoutGroup, motion } from "motion/react";
import { useId, type ReactNode } from "react";
import { spring } from "../../motion/presets.js";
import { useMotionPreference } from "../../motion/useMotionPreference.js";
import { cn } from "../../utils/cn.js";
import { surfaceClass, type Surface } from "../Layer.js";

export type MobileTabBarItem<T extends string = string> = {
  value: T;
  label: string;
  icon: ReactNode;
  badge?: ReactNode;
};
export type MobileTabBarProps<T extends string = string> = {
  items: readonly MobileTabBarItem<T>[];
  value: T;
  onValueChange: (value: T) => void;
  surface?: Surface;
  className?: string;
  "aria-label"?: string;
};

export function MobileTabBar<T extends string>({
  items,
  value,
  onValueChange,
  surface = "default",
  className,
  "aria-label": label = "底部导航",
}: MobileTabBarProps<T>) {
  const id = useId();
  const reduced = useMotionPreference();
  return (
    <LayoutGroup id={id}>
      <nav
        aria-label={label}
        data-surface={surface}
        className={cn(
          "sw-box sw-mobile-tabs swell:flex swell:overflow-x-auto swell:overscroll-x-contain swell:items-stretch swell:gap-1 swell:border-t swell:border-sw-line swell:bg-sw-surface swell:p-2 swell:text-sw-muted",
          !reduced && "swell:scroll-smooth",
          surfaceClass(surface),
          className,
        )}
      >
        {items.map((item) => {
          const selected = item.value === value;
          return (
            <motion.button
              type="button"
              key={item.value}
              aria-current={selected ? "page" : undefined}
              onClick={() => onValueChange(item.value)}
              whileTap={reduced ? undefined : { scale: 0.94 }}
              transition={spring}
              className="sw-control swell:relative swell:flex swell:min-h-[44px] swell:min-w-[44px] swell:flex-1 swell:flex-col swell:items-center swell:justify-center swell:gap-1 swell:rounded-xl swell:py-1.5 swell:aria-[current=page]:text-sw-accent"
            >
              {selected && (
                <motion.span
                  aria-hidden
                  layoutId={reduced ? undefined : "mobile-indicator"}
                  transition={spring}
                  className="swell:absolute swell:inset-0 swell:rounded-xl swell:bg-sw-accent/10"
                />
              )}
              <span className="swell:relative swell:inline-flex">
                <span aria-hidden className="swell:inline-flex">
                  {item.icon}
                </span>
                {item.badge != null && (
                  <span className="swell:absolute swell:-top-1 swell:left-3/4 swell:min-w-4 swell:rounded-full swell:bg-sw-danger swell:px-1 swell:text-center swell:text-[10px] swell:leading-4 swell:text-white">
                    {item.badge}
                  </span>
                )}
              </span>
              <span className="swell:relative swell:max-w-full swell:truncate swell:text-xs">
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </nav>
    </LayoutGroup>
  );
}
