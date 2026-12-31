import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import { cn } from "../../utils/cn.js";

export type ResizablePanelGroupProps = ComponentProps<"div"> & {
  direction?: "horizontal" | "vertical";
};
export type ResizablePanelProps = ComponentProps<"div"> & {
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
};
export type ResizableHandleProps = ComponentProps<"div">;
type Bounds = { min: number; max: number };
const clamp = (value: number, { min, max }: Bounds) =>
  Math.min(max, Math.max(min, value));

function layout(panels: ResizablePanelProps[], current?: number[]) {
  const bounds = panels.map(({ minSize = 0, maxSize = 100 }) => ({
    min: minSize,
    max: maxSize,
  }));
  const unset = panels.filter((p) => p.defaultSize === undefined).length;
  const rest = 100 - panels.reduce((sum, p) => sum + (p.defaultSize ?? 0), 0);
  const sizes = panels.map((panel, i) =>
    clamp(current?.[i] ?? panel.defaultSize ?? rest / unset, bounds[i]),
  );
  // 先让未指定尺寸的面板均分剩余空间，触及边界后再分配给其他面板。
  for (let pass = 0; pass < panels.length + 1; pass++) {
    const delta = 100 - sizes.reduce((sum, size) => sum + size, 0);
    if (Math.abs(delta) < 0.000001) break;
    const eligible = sizes
      .map((_, i) => i)
      .filter((i) =>
        delta > 0 ? sizes[i] < bounds[i].max : sizes[i] > bounds[i].min,
      );
    const flexible = eligible.filter(
      (i) => panels[i].defaultSize === undefined,
    );
    const targets = flexible.length ? flexible : eligible;
    if (!targets.length) break;
    for (const i of targets)
      sizes[i] = clamp(sizes[i] + delta / targets.length, bounds[i]);
  }
  return { sizes, bounds };
}
const Context = createContext<{
  vertical: boolean;
  index: number;
  sizes: number[];
  bounds: Bounds[];
  resize: (index: number, size: number) => void;
} | null>(null);

export function ResizablePanelGroup({
  direction = "horizontal",
  className,
  children,
  ...props
}: ResizablePanelGroupProps) {
  const vertical = direction === "vertical";
  const panels = Children.toArray(children).flatMap((child) =>
    isValidElement<ResizablePanelProps>(child) && child.type === ResizablePanel
      ? [child.props]
      : [],
  );
  const [current, setCurrent] = useState<number[]>();
  const { sizes, bounds } = layout(
    panels,
    current?.length === panels.length ? current : undefined,
  );
  function resize(index: number, size: number) {
    const next = sizes.slice();
    next[index + 1] += next[index] - size;
    next[index] = size;
    setCurrent(next);
  }
  let index = -1;
  return (
    <div
      {...props}
      data-direction={direction}
      className={cn(
        "sw-box swell:flex swell:size-full swell:min-h-0 swell:min-w-0 swell:overflow-hidden",
        vertical && "swell:flex-col",
        className,
      )}
    >
      {Children.map(children, (child) => {
        if (!isValidElement(child)) return child;
        if (child.type === ResizablePanel) index++;
        return (
          <Context.Provider value={{ vertical, index, sizes, bounds, resize }}>
            {child}
          </Context.Provider>
        );
      })}
    </div>
  );
}

export function ResizablePanel({
  defaultSize,
  minSize,
  maxSize,
  className,
  style,
  ...props
}: ResizablePanelProps) {
  const { sizes, index } = useContext(Context)!;
  return (
    <div
      {...props}
      data-resizable-panel=""
      style={{ ...style, flex: "0 1 " + sizes[index] + "%" }}
      className={cn(
        "sw-box swell:min-h-0 swell:min-w-0 swell:overflow-hidden",
        className,
      )}
    />
  );
}

export function ResizableHandle({
  className,
  onKeyDown,
  onPointerDown,
  onPointerMove,
  onLostPointerCapture,
  onPointerUp,
  onPointerCancel,
  ...props
}: ResizableHandleProps) {
  const { vertical, index, sizes, bounds, resize } = useContext(Context)!;
  const drag = useRef<{
    pointer: number;
    start: number;
    size: number;
    length: number;
  } | null>(null);
  if (!bounds[index] || !bounds[index + 1]) return null;
  const size = sizes[index];
  const total = size + sizes[index + 1];
  const limits = {
    min: Math.max(bounds[index].min, total - bounds[index + 1].max),
    max: Math.min(bounds[index].max, total - bounds[index + 1].min),
  };
  function move(next: number) {
    resize(index, clamp(next, limits));
  }
  return (
    <div
      tabIndex={0}
      {...props}
      role="separator"
      aria-orientation={vertical ? "horizontal" : "vertical"}
      aria-valuenow={size}
      aria-valuemin={limits.min}
      aria-valuemax={limits.max}
      className={cn(
        "sw-box swell:relative swell:shrink-0 swell:touch-none swell:bg-sw-line swell:select-none swell:before:absolute swell:before:-inset-1 swell:after:absolute swell:after:inset-0 swell:after:m-auto swell:after:rounded-full swell:after:bg-sw-muted swell:hover:after:bg-sw-accent swell:focus-visible:after:bg-sw-accent swell:hover:bg-sw-accent swell:focus-visible:bg-sw-accent swell:focus-visible:outline-sw-accent",
        vertical
          ? "swell:h-px swell:cursor-row-resize swell:after:h-[3px] swell:after:w-6"
          : "swell:w-px swell:cursor-col-resize swell:after:w-[3px] swell:after:h-6",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        const step =
          event.key === (vertical ? "ArrowDown" : "ArrowRight")
            ? 1
            : event.key === (vertical ? "ArrowUp" : "ArrowLeft")
              ? -1
              : 0;
        if (!step) return;
        event.preventDefault();
        move(size + step);
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (event.defaultPrevented || event.button !== 0 || drag.current)
          return;
        const node = event.currentTarget;
        // 百分比以面板可用空间为基准，分割线自身不占比例。
        const length = Array.from(
          node.parentElement!.querySelectorAll<HTMLElement>(
            ":scope > [data-resizable-panel]",
          ),
        ).reduce(
          (sum, panel) =>
            sum + panel.getBoundingClientRect()[vertical ? "height" : "width"],
          0,
        );
        if (!length) return;
        node.setPointerCapture(event.pointerId);
        drag.current = {
          pointer: event.pointerId,
          start: vertical ? event.clientY : event.clientX,
          size,
          length,
        };
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        const start = drag.current;
        if (
          event.defaultPrevented ||
          !start ||
          start.pointer !== event.pointerId
        )
          return;
        move(
          start.size +
            (((vertical ? event.clientY : event.clientX) - start.start) * 100) /
              start.length,
        );
      }}
      onPointerUp={(event) => {
        if (drag.current?.pointer === event.pointerId) drag.current = null;
        onPointerUp?.(event);
      }}
      onPointerCancel={(event) => {
        if (drag.current?.pointer === event.pointerId) drag.current = null;
        onPointerCancel?.(event);
      }}
      onLostPointerCapture={(event) => {
        if (drag.current?.pointer === event.pointerId) drag.current = null;
        onLostPointerCapture?.(event);
      }}
    />
  );
}
