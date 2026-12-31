import { ChevronDown, ChevronRight } from "lucide-react";
import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../../utils/cn.js";

export type TreeItem = {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  children?: readonly TreeItem[];
};
export type TreeProps = Omit<
  ComponentProps<"div">,
  "children" | "defaultValue"
> & {
  items: readonly TreeItem[];
  expanded?: readonly string[];
  defaultExpanded?: readonly string[];
  onExpandedChange?: (expanded: string[]) => void;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};
export function Tree({
  items,
  expanded,
  defaultExpanded = [],
  onExpandedChange,
  value,
  defaultValue,
  onValueChange,
  className,
  onKeyDown,
  ...props
}: TreeProps) {
  const [open, setOpen] = useState(defaultExpanded);
  const [selected, setSelected] = useState(defaultValue);
  const [focused, setFocused] = useState<string>();
  const active = value ?? selected;
  const ids = new Set(expanded ?? open);
  const rows: { item: TreeItem; level: number; parent?: number }[] = [];
  function visit(nodes: readonly TreeItem[], level: number, parent?: number) {
    for (const item of nodes) {
      const index = rows.push({ item, level, parent }) - 1;
      if (item.children && ids.has(item.id))
        visit(item.children, level + 1, index);
    }
  }
  visit(items, 1);
  const tabStop =
    rows.find((r) => r.item.id === focused) ??
    rows.find((r) => r.item.id === active) ??
    rows[0];
  function toggle(id: string) {
    const next = new Set(ids);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    const result = [...next];
    if (expanded === undefined) setOpen(result);
    onExpandedChange?.(result);
  }
  function select(id: string) {
    if (value === undefined) setSelected(id);
    if (active !== id) onValueChange?.(id);
  }
  return (
    <div
      {...props}
      role="tree"
      className={cn("sw-box swell:text-sm swell:text-sw-ink", className)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        const nodes = Array.from(
          event.currentTarget.querySelectorAll<HTMLElement>(
            ':scope > [role="treeitem"]',
          ),
        );
        const index = nodes.indexOf(event.target as HTMLElement);
        if (index < 0) return;
        const { item, parent } = rows[index];
        switch (event.key) {
          case "ArrowDown":
            nodes[index + 1]?.focus();
            break;
          case "ArrowUp":
            nodes[index - 1]?.focus();
            break;
          case "ArrowRight":
            if (item.children?.length) {
              if (ids.has(item.id)) nodes[index + 1]?.focus();
              else toggle(item.id);
            }
            break;
          case "ArrowLeft":
            if (item.children?.length && ids.has(item.id)) toggle(item.id);
            else if (parent !== undefined) nodes[parent].focus();
            break;
          case "Enter":
          case " ":
            select(item.id);
            break;
          default:
            return;
        }
        event.preventDefault();
      }}
    >
      {rows.map((row) => {
        const { item, level } = row;
        const branch = !!item.children?.length;
        const Chevron = ids.has(item.id) ? ChevronDown : ChevronRight;
        return (
          <div
            key={item.id}
            role="treeitem"
            aria-level={level}
            aria-selected={active === item.id}
            aria-expanded={branch ? ids.has(item.id) : undefined}
            tabIndex={tabStop === row ? 0 : -1}
            style={{ paddingInlineStart: 8 + (level - 1) * 16 }}
            onFocus={() => setFocused(item.id)}
            onClick={(event) => {
              event.currentTarget.focus();
              if (branch) toggle(item.id);
              else select(item.id);
            }}
            className="sw-box swell:flex swell:cursor-pointer swell:items-center swell:gap-1.5 swell:rounded-lg swell:py-2 swell:pr-2 swell:select-none swell:hover:bg-sw-soft swell:aria-selected:bg-sw-accent/10 swell:aria-selected:text-sw-accent swell:focus-visible:outline-2 swell:focus-visible:-outline-offset-2 swell:focus-visible:outline-sw-accent"
          >
            {branch ? (
              <Chevron size={14} aria-hidden className="swell:shrink-0" />
            ) : (
              <span aria-hidden className="swell:w-3.5 swell:shrink-0" />
            )}
            {item.icon}
            <span className="swell:truncate">{item.label}</span>
          </div>
        );
      })}
    </div>
  );
}
