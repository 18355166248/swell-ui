import type { ReactNode } from "react";
import { cn } from "../../utils/cn.js";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "../Drawer.js";
import type { BottomSheetProps } from "./BottomSheet.js";

export type ActionSheetItem = {
  label: string;
  icon?: ReactNode;
  destructive?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
};
export type ActionSheetGroup = {
  label?: string;
  items: readonly ActionSheetItem[];
};
export type ActionSheetProps = Omit<
  BottomSheetProps,
  "snapPoints" | "dismissThreshold" | "children"
> & {
  groups: readonly ActionSheetGroup[];
  cancelLabel?: string;
};

const row =
  "sw-control swell:flex swell:w-full swell:min-h-[44px] swell:items-center swell:justify-center swell:gap-2 swell:rounded-xl swell:px-3 swell:py-3 swell:hover:bg-sw-soft swell:disabled:opacity-50";

export function ActionSheet({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  groups,
  cancelLabel = "取消",
  className,
  ...panelProps
}: ActionSheetProps) {
  return (
    <Drawer open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
      <DrawerContent
        {...panelProps}
        side="bottom"
        aria-describedby={undefined}
        className={cn(
          "sw-mobile-sheet swell:flex swell:max-h-[min(90%,calc(100%-var(--swell-safe-top)))] swell:flex-col swell:gap-3 swell:overflow-hidden swell:p-4",
          className,
        )}
      >
        <DrawerTitle className="swell:text-center swell:text-sm swell:text-sw-muted">
          {title}
        </DrawerTitle>
        <div className="swell:min-h-0 swell:overflow-y-auto swell:overscroll-contain">
          {groups.map(({ items, label }, index) => (
            <div
              key={index}
              role="group"
              aria-label={label}
              className="sw-box swell:border-sw-line swell:py-1 swell:not-first:border-t"
            >
              {label && (
                <div className="swell:py-1 swell:text-center swell:text-xs swell:text-sw-muted">
                  {label}
                </div>
              )}
              {items.map((item) => (
                <DrawerClose key={item.label} asChild>
                  <button
                    type="button"
                    disabled={item.disabled}
                    onClick={item.onSelect}
                    className={cn(
                      row,
                      item.destructive && "swell:text-[var(--sw-danger-text)]",
                    )}
                  >
                    {item.icon && (
                      <span aria-hidden className="swell:inline-flex">
                        {item.icon}
                      </span>
                    )}
                    {item.label}
                  </button>
                </DrawerClose>
              ))}
            </div>
          ))}
        </div>
        <DrawerClose
          type="button"
          className={cn(
            row,
            "swell:shrink-0 swell:bg-sw-soft swell:font-semibold",
          )}
        >
          {cancelLabel}
        </DrawerClose>
      </DrawerContent>
    </Drawer>
  );
}
