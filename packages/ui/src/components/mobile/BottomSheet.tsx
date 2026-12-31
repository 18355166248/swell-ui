import { spring } from "motion";
import {
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { rubberBand, trackVelocity } from "../../motion/gesture.js";
import { useMotionPreference } from "../../motion/useMotionPreference.js";
import { cn } from "../../utils/cn.js";
import { DialogPanel } from "../DialogPanel.js";
import {
  Drawer,
  DrawerTitle,
  DrawerTrigger,
  type DrawerContentProps,
  type DrawerProps,
} from "../Drawer.js";

export type BottomSheetProps = Pick<
  DrawerProps,
  "open" | "defaultOpen" | "onOpenChange"
> &
  Pick<
    DrawerContentProps,
    | "surface"
    | "disableExitAnimation"
    | "container"
    | "className"
    | "onCloseAutoFocus"
  > & {
    trigger?: ReactElement;
    title: ReactNode;
    children?: ReactNode;
    /** 相对可用高度的比例，取值 (0, 1]，首次打开停在最低档。 */
    snapPoints?: readonly number[];
    /** 慢拖至最低档以下多少像素后松手关闭。 */
    dismissThreshold?: number;
  };

const defaults = [0.45, 0.85];
// 生成 CSS 弹簧曲线，仍可在过渡中读取实时高度、重新接管拖动。
const rebound =
  "height " + spring({ keyframes: [0, 1], duration: 320, bounce: 0.3 });

export function BottomSheet({
  open,
  defaultOpen = false,
  onOpenChange,
  trigger,
  title,
  children,
  snapPoints = defaults,
  dismissThreshold = 80,
  className,
  ...panelProps
}: BottomSheetProps) {
  const [internal, setInternal] = useState(defaultOpen);
  const visible = open ?? internal;
  const reduced = useMotionPreference();
  const points = [...new Set(snapPoints.filter((n) => n > 0 && n <= 1))].sort(
    (a, b) => a - b,
  );
  if (!points.length) points.push(...defaults);
  const [index, setIndex] = useState(0);
  const [height, setHeight] = useState<number>();
  const point = points[Math.min(index, points.length - 1)];
  const panel = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    id: number;
    y: number;
    start: number;
    available: number;
    velocity: ReturnType<typeof trackVelocity>;
  } | null>(null);
  const moved = useRef(false);
  function change(next: boolean) {
    if (open === undefined) setInternal(next);
    onOpenChange?.(next);
  }
  function cancel() {
    drag.current = null;
    setHeight(undefined);
  }
  // 受控关闭也会卸载把手，不依赖浏览器补发 lostpointercapture。
  useLayoutEffect(() => {
    if (!visible) {
      cancel();
      setIndex(0);
    }
  }, [visible]);
  return (
    <Drawer open={visible} onOpenChange={change}>
      {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
      <DialogPanel
        overlayRef={overlay}
        {...panelProps}
        ref={panel}
        side="bottom"
        aria-describedby={undefined}
        className={cn(
          "sw-mobile-sheet swell:flex swell:max-h-[calc(100%-var(--swell-safe-top))] swell:flex-col swell:overflow-hidden swell:p-0",
          className,
        )}
        style={{
          height: height === undefined ? point * 100 + "%" : height,
          transition:
            reduced || height !== undefined
              ? "none"
              : point === points[points.length - 1]
                ? rebound
                : "height 220ms ease-out",
        }}
      >
        <button
          type="button"
          aria-label="调整面板高度"
          className="sw-control swell:grid swell:h-[44px] swell:shrink-0 swell:touch-none swell:cursor-grab swell:place-items-center swell:select-none swell:active:cursor-grabbing"
          onPointerDown={(event) => {
            if (
              event.button !== 0 ||
              drag.current ||
              !panel.current ||
              !overlay.current
            )
              return;
            // 遮罩铺满面板的定位容器。切档过程中只用实时面板高度作为拖动起点。
            const available = overlay.current.getBoundingClientRect().height;
            const start = panel.current.getBoundingClientRect().height;
            moved.current = false;
            setHeight(start);
            drag.current = {
              id: event.pointerId,
              y: event.clientY,
              start,
              available,
              velocity: trackVelocity(event.clientY, event.timeStamp),
            };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            const current = drag.current;
            if (!current || current.id !== event.pointerId) return;
            const delta = event.clientY - current.y;
            current.velocity(event.clientY, event.timeStamp);
            if (!moved.current && Math.abs(delta) < 4) return;
            moved.current = true;
            const next = current.start - delta;
            const highest = current.available * points[points.length - 1];
            setHeight(
              next > highest
                ? highest + (reduced ? 0 : rubberBand(next - highest))
                : Math.max(0, next),
            );
          }}
          onPointerUp={(event) => {
            const current = drag.current;
            if (!current || current.id !== event.pointerId) return;
            cancel();
            const delta = event.clientY - current.y;
            if (Math.abs(delta) < 4 && !moved.current) return;
            moved.current = true;
            const next = current.start - delta;
            // 最低档的实际布局与百分比计算可能相差亚像素。只消除起点误差，
            // 保留实际拖动距离和切档中断时尚未到达最低档的距离。
            const aboveLowest = current.start - points[0] * current.available;
            const beyondLowest =
              Math.abs(aboveLowest) < 0.5 ? delta : delta - aboveLowest;
            if (beyondLowest > Math.max(0, dismissThreshold)) {
              change(false);
              return;
            }
            const vy = current.velocity(event.clientY, event.timeStamp);
            // 从手指按下时的实际高度找相邻档位，切档尚未结束时不能用目标 index。
            if (delta > 24 && vy > 450) {
              let lower = points.length - 1;
              while (
                lower >= 0 &&
                points[lower] * current.available >= current.start - 0.5
              )
                lower--;
              if (lower < 0) change(false);
              else setIndex(lower);
              return;
            }
            if (delta < -24 && vy < -450) {
              const higher = points.findIndex(
                (n) => n * current.available > current.start + 0.5,
              );
              const last = points.length - 1;
              setIndex(
                higher < 0 || next >= points[last] * current.available
                  ? last
                  : higher,
              );
              return;
            }
            const distance = (n: number) =>
              Math.abs(n * current.available - next);
            setIndex(
              points.reduce(
                (best, n, i) =>
                  distance(n) < distance(points[best]) ? i : best,
                0,
              ),
            );
          }}
          onLostPointerCapture={(event) => {
            if (drag.current?.id === event.pointerId) cancel();
          }}
          onPointerCancel={(event) => {
            if (drag.current?.id === event.pointerId) cancel();
          }}
          onClick={(event) => {
            // 拖拽完成后的合成 click 不能再次切档，键盘激活始终有效。
            if (!event.detail || !moved.current)
              setIndex((index + 1) % points.length);
          }}
          onKeyDown={(event) => {
            if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
            event.preventDefault();
            setIndex(
              Math.max(
                0,
                Math.min(
                  points.length - 1,
                  index + (event.key === "ArrowUp" ? 1 : -1),
                ),
              ),
            );
          }}
        >
          <span
            aria-hidden
            className="swell:h-1.5 swell:w-10 swell:rounded-full swell:bg-sw-track"
          />
        </button>
        <div className="swell:min-h-0 swell:overflow-y-auto swell:overscroll-contain swell:px-5 swell:pb-4">
          <DrawerTitle className="swell:mb-3">{title}</DrawerTitle>
          {children}
        </div>
      </DialogPanel>
    </Drawer>
  );
}
