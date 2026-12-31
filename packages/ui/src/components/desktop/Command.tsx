import { Search } from "lucide-react";
import { useComposedRefs, useIsPresent } from "motion/react";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "../../utils/cn.js";
import { Dialog, DialogContent, DialogTitle } from "../Dialog.js";
import { surfaceClass, type Surface } from "../Layer.js";

const Context = createContext<{
  listId: string;
  query: string;
  search: (query: string) => void;
  active?: string;
  highlight: (id: string) => void;
  empty: boolean;
} | null>(null);
const Close = createContext<(() => void) | undefined>(undefined);

export type CommandProps = ComponentProps<"div"> & { surface?: Surface };
export function Command({
  ref,
  className,
  surface = "default",
  children,
  onKeyDown,
  ...props
}: CommandProps) {
  const root = useRef<HTMLDivElement>(null);
  const rootRef = useComposedRefs(ref, root);
  const listId = useId();
  const [query, search] = useState("");
  const [active, highlight] = useState<string>();
  const [empty, setEmpty] = useState(false);
  const options = useRef<HTMLElement[]>([]);
  const inDialog = !!useContext(Close);
  const present = useIsPresent();
  const wasPresent = useRef(present);
  useLayoutEffect(() => {
    const node = root.current!;
    const reopening = inDialog && present && !wasPresent.current;
    wasPresent.current = present;
    // 退场中重开会复用面板。本次同步直接按空查询过滤，避免旧查询覆盖首项。
    if (reopening) {
      search("");
      node.querySelector("input")?.focus({ preventScroll: true });
    }
    const terms = (reopening ? "" : query).trim().toLowerCase().split(/\s+/);
    // 以实际挂载的文本和 DOM 顺序匹配，兼容异步列表、图标和自定义包装。
    function sync(reset = false) {
      const visible = Array.from(
        node.querySelectorAll<HTMLElement>("[data-command-item]"),
      ).filter((item) => {
        const text = [item.dataset.commandItem, item.textContent]
          .join(" ")
          .toLowerCase();
        item.hidden = !terms.every((term) => text.includes(term));
        return !item.hidden;
      });
      for (const group of node.querySelectorAll<HTMLElement>(
        "[data-command-group]",
      ))
        group.hidden = !group.querySelector(
          "[data-command-item]:not([hidden])",
        );
      setEmpty(!visible.length);
      options.current = visible.filter(
        (item) => item.getAttribute("aria-disabled") !== "true",
      );
      highlight((previous) =>
        !reset && options.current.some((item) => item.id === previous)
          ? previous
          : options.current[0]?.id,
      );
    }
    sync(reopening);
    const observer = new MutationObserver(() => sync());
    observer.observe(node, {
      subtree: true,
      childList: true,
      characterData: true,
      attributeFilter: ["aria-disabled", "data-command-item"],
    });
    return () => observer.disconnect();
  }, [query, children, present, inDialog]);
  useLayoutEffect(() => {
    const node = root.current!;
    if (!node.contains(node.ownerDocument.activeElement)) return;
    const item = options.current.find((item) => item.id === active);
    const list = item?.closest<HTMLElement>('[role="listbox"]');
    if (!item || !list || !node.contains(list)) return;
    // scrollIntoView 会连带滚动宿主。仅补偿当前项超出列表视口的距离。
    const top = list.getBoundingClientRect().top + list.clientTop;
    const bottom = top + list.clientHeight;
    const rect = item.getBoundingClientRect();
    if (rect.top < top) list.scrollTop += rect.top - top;
    else if (rect.bottom > bottom) list.scrollTop += rect.bottom - bottom;
  }, [active, query]);
  return (
    <Context.Provider
      value={{ listId, query, search, active, highlight, empty }}
    >
      <div
        {...props}
        ref={rootRef}
        data-surface={surface}
        className={cn(
          "sw-box swell:overflow-hidden swell:rounded-sw-panel swell:bg-sw-surface swell:text-sm swell:text-sw-ink",
          surfaceClass(surface),
          className,
        )}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || event.nativeEvent.isComposing) return;
          const items = options.current;
          const index = items.findIndex((item) => item.id === active);
          if (event.key === "Enter") {
            event.preventDefault();
            if (!event.repeat) items[index]?.click();
          } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (items.length)
              highlight(
                items[
                  (index +
                    (event.key === "ArrowDown" ? 1 : -1) +
                    items.length) %
                    items.length
                ].id,
              );
          }
        }}
      >
        {children}
      </div>
    </Context.Provider>
  );
}

export type CommandInputProps = Omit<
  ComponentProps<"input">,
  "value" | "defaultValue"
> & { onValueChange?: (value: string) => void };
export function CommandInput({
  className,
  onValueChange,
  onChange,
  ...props
}: CommandInputProps) {
  const ctx = useContext(Context)!;
  return (
    <div className="sw-box swell:flex swell:items-center swell:gap-3 swell:border-b swell:border-sw-line swell:focus-within:border-sw-accent swell:focus-within:shadow-[inset_0_-1px_var(--sw-accent)] swell:px-4">
      <Search aria-hidden size={17} className="swell:text-sw-muted" />
      <input
        aria-label="搜索命令"
        placeholder="搜索命令…"
        {...props}
        role="combobox"
        aria-expanded
        aria-autocomplete="list"
        aria-controls={ctx.listId}
        aria-activedescendant={ctx.active}
        value={ctx.query}
        className={cn(
          "sw-control swell:h-12 swell:min-w-0 swell:flex-1 swell:cursor-text swell:placeholder:text-sw-muted swell:focus-visible:outline-none",
          className,
        )}
        onChange={(event) => {
          ctx.search(event.currentTarget.value);
          onValueChange?.(event.currentTarget.value);
          onChange?.(event);
        }}
      />
    </div>
  );
}
export function CommandList({ className, ...props }: ComponentProps<"div">) {
  const { listId } = useContext(Context)!;
  return (
    <div
      aria-label="命令"
      {...props}
      role="listbox"
      id={listId}
      className={cn(
        "sw-box swell:max-h-[min(22rem,55dvh)] swell:overflow-y-auto swell:overscroll-contain swell:p-1.5",
        className,
      )}
    />
  );
}
export type CommandGroupProps = ComponentProps<"div"> & { heading?: ReactNode };
export function CommandGroup({
  heading,
  children,
  ...props
}: CommandGroupProps) {
  const id = useId();
  return (
    <div
      aria-labelledby={heading ? id : undefined}
      {...props}
      role="group"
      data-command-group=""
    >
      {heading && (
        <div
          id={id}
          className="swell:px-2.5 swell:py-2 swell:text-xs swell:text-sw-muted"
        >
          {heading}
        </div>
      )}
      {children}
    </div>
  );
}
export type CommandItemProps = Omit<ComponentProps<"div">, "onSelect"> & {
  value: string;
  keywords?: readonly string[];
  disabled?: boolean;
  onSelect?: (value: string) => void;
};
export function CommandItem({
  value,
  keywords = [],
  disabled = false,
  onSelect,
  onClick,
  onPointerMove,
  onMouseDown,
  className,
  ...props
}: CommandItemProps) {
  const { active, highlight } = useContext(Context)!;
  const close = useContext(Close);
  const fallback = useId();
  const id = props.id ?? fallback;
  return (
    <div
      {...props}
      id={id}
      role="option"
      data-command-item={[value, ...keywords].join(" ")}
      aria-disabled={disabled}
      aria-selected={active === id}
      className={cn(
        "sw-box swell:flex swell:cursor-pointer swell:items-center swell:gap-2.5 swell:rounded-sw-control swell:px-2.5 swell:py-2 swell:aria-selected:bg-sw-accent/10 swell:aria-selected:text-sw-accent swell:aria-disabled:cursor-not-allowed swell:aria-disabled:opacity-45 swell:[&[hidden]]:hidden",
        className,
      )}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (
          !disabled &&
          !event.defaultPrevented &&
          event.pointerType !== "touch"
        )
          highlight(id);
      }}
      onMouseDown={(event) => {
        onMouseDown?.(event);
        event.preventDefault();
      }}
      onClick={(event) => {
        if (disabled) return;
        onClick?.(event);
        if (event.defaultPrevented) return;
        onSelect?.(value);
        close?.();
      }}
    />
  );
}
export function CommandEmpty({ className, ...props }: ComponentProps<"div">) {
  return useContext(Context)!.empty ? (
    <div
      role="status"
      {...props}
      className={cn(
        "swell:p-6 swell:text-center swell:text-sw-muted",
        className,
      )}
    />
  ) : null;
}
export function CommandSeparator({
  className,
  ...props
}: ComponentProps<"div">) {
  return useContext(Context)!.query.trim() ? null : (
    <div
      {...props}
      role="separator"
      className={cn("swell:my-1 swell:h-px swell:bg-sw-line", className)}
    />
  );
}
export function CommandShortcut({
  className,
  ...props
}: ComponentProps<"kbd">) {
  return (
    <kbd
      {...props}
      className={cn(
        "swell:ml-auto swell:text-xs swell:text-sw-muted",
        className,
      )}
    />
  );
}

export type CommandDialogProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  shortcut?: boolean;
  title?: string;
  surface?: Surface;
  children: ReactNode;
};
export function CommandDialog({
  open,
  defaultOpen = false,
  onOpenChange,
  shortcut = true,
  title = "命令面板",
  surface = "default",
  children,
}: CommandDialogProps) {
  const [internal, setInternal] = useState(defaultOpen);
  const visible = open ?? internal;
  const restore = useRef<HTMLElement | null>(null);
  function change(next: boolean) {
    if (open === undefined) setInternal(next);
    onOpenChange?.(next);
  }
  useEffect(() => {
    if (!shortcut) return;
    function keydown(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        !(event.metaKey || event.ctrlKey) ||
        event.key.toLowerCase() !== "k"
      )
        return;
      event.preventDefault();
      if (!event.repeat) change(!visible);
    }
    document.addEventListener("keydown", keydown);
    return () => document.removeEventListener("keydown", keydown);
  }, [shortcut, visible, open, onOpenChange]);
  return (
    <Dialog open={visible} onOpenChange={change}>
      <DialogContent
        surface={surface}
        aria-describedby={undefined}
        className="swell:p-0"
        onOpenAutoFocus={() => {
          // 快捷键可从任意控件唤起，没有固定的 DialogTrigger。
          restore.current =
            document.activeElement instanceof HTMLElement
              ? document.activeElement
              : null;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (document.activeElement === document.body)
            restore.current?.focus({ preventScroll: true });
        }}
      >
        <DialogTitle className="swell:sr-only">{title}</DialogTitle>
        <Close.Provider value={() => change(false)}>
          <Command className="swell:bg-transparent">{children}</Command>
        </Close.Provider>
      </DialogContent>
    </Dialog>
  );
}
