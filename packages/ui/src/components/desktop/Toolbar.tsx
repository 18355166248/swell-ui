import { useComposedRefs } from "motion/react";
import { useLayoutEffect, useRef, type ComponentProps } from "react";
import { cn } from "../../utils/cn.js";
import { surfaceClass, type Surface } from "../Layer.js";

export type ToolbarProps = ComponentProps<"div"> & { surface?: Surface };
function buttons(root: HTMLDivElement) {
  return Array.from(
    root.querySelectorAll<HTMLButtonElement>("button[data-toolbar-button]"),
  ).filter((button) => button.closest('[role="toolbar"]') === root);
}
function sync(root: HTMLDivElement, target?: EventTarget) {
  const items = buttons(root);
  const enabled = items.filter((button) => !button.disabled);
  const stop =
    enabled.find((button) => button === target) ??
    enabled.find((button) => button.tabIndex === 0) ??
    enabled[0];
  for (const item of items) item.tabIndex = item === stop ? 0 : -1;
}
export function Toolbar({
  surface = "default",
  className,
  ref,
  onFocus,
  onKeyDown,
  ...props
}: ToolbarProps) {
  const root = useRef<HTMLDivElement>(null);
  const composed = useComposedRefs(root, ref);
  useLayoutEffect(() => sync(root.current!));
  useLayoutEffect(() => {
    const node = root.current!;
    const observer = new MutationObserver(() => sync(node));
    observer.observe(node, {
      subtree: true,
      childList: true,
      attributeFilter: ["disabled"],
    });
    return () => observer.disconnect();
  }, []);
  return (
    <div
      {...props}
      ref={composed}
      role="toolbar"
      aria-orientation="horizontal"
      data-surface={surface}
      className={cn(
        "sw-box swell:flex swell:items-center swell:gap-1 swell:rounded-sw-control swell:border swell:border-sw-line swell:bg-sw-surface swell:p-1 swell:text-sm swell:text-sw-ink",
        surfaceClass(surface),
        className,
      )}
      onFocus={(event) => {
        onFocus?.(event);
        sync(event.currentTarget, event.target);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        const items = buttons(event.currentTarget).filter(
          (button) => !button.disabled,
        );
        const index = items.indexOf(event.target as HTMLButtonElement);
        if (index < 0) return;
        const next =
          event.key === "ArrowLeft"
            ? index - 1
            : event.key === "ArrowRight"
              ? index + 1
              : event.key === "Home"
                ? 0
                : event.key === "End"
                  ? items.length - 1
                  : null;
        if (next === null) return;
        event.preventDefault();
        items[(next + items.length) % items.length].focus();
      }}
    />
  );
}
export type ToolbarButtonProps = ComponentProps<"button"> & {
  active?: boolean;
};
export function ToolbarButton({
  active,
  className,
  ...props
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      {...props}
      data-toolbar-button=""
      tabIndex={-1}
      className={cn(
        "sw-control swell:inline-flex swell:h-8 swell:min-w-8 swell:items-center swell:justify-center swell:gap-1.5 swell:rounded-md swell:px-2 swell:enabled:hover:bg-sw-soft swell:aria-pressed:bg-sw-accent/10 swell:aria-pressed:text-sw-accent swell:disabled:opacity-40 swell:focus-visible:-outline-offset-2",
        className,
      )}
    />
  );
}
export function ToolbarGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      role="group"
      className={cn("swell:flex swell:items-center swell:gap-1", className)}
    />
  );
}
export function ToolbarSeparator({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      {...props}
      role="separator"
      aria-orientation="vertical"
      className={cn(
        "swell:mx-1 swell:h-5 swell:w-px swell:bg-sw-line",
        className,
      )}
    />
  );
}
