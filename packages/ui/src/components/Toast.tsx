import { CircleCheck, CircleX, Info, TriangleAlert, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
  type ReactNode,
} from "react";
import {
  gestureTolerance,
  rubberBand,
  trackVelocity,
} from "../motion/gesture.js";
import { easeOut, spring } from "../motion/presets.js";
import { useMotionPreference } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";

const icons = {
  default: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  error: CircleX,
};
export type ToastOptions = {
  message: ReactNode;
  variant?: "default" | "success" | "warning" | "error";
  /** 毫秒，0 表示保留至手动关闭。 */
  duration?: number;
};

type ToastItem = Required<ToastOptions> & { id: number };
type ToastActions = {
  toast: (options: ToastOptions) => number;
  dismiss: (id: number) => void;
};

const Actions = createContext<ToastActions | null>(null);
const Items = createContext<ToastItem[]>([]);

export function useToast() {
  const actions = useContext(Actions);
  if (!actions) throw new Error("useToast 需要在 ToastProvider 内调用");
  return actions;
}

export type ToastProviderProps = PropsWithChildren<{ duration?: number }>;

export function ToastProvider({
  children,
  duration = 4000,
}: ToastProviderProps) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const dismiss = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);
  const actions = useMemo<ToastActions>(
    () => ({
      toast({ message, variant = "default", duration: timeout = duration }) {
        const item = {
          id: nextId.current++,
          message,
          variant,
          duration: timeout,
        };
        setItems((current) => [...current, item]);
        return item.id;
      },
      dismiss,
    }),
    [duration, dismiss],
  );

  return (
    <Actions.Provider value={actions}>
      <Items.Provider value={items}>{children}</Items.Provider>
    </Actions.Provider>
  );
}

function Toast({ id, message, variant, duration }: ToastItem) {
  const { dismiss } = useToast();
  const reduced = useMotionPreference();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const swipe = useRef<{
    id: number;
    x: number;
    y: number;
    direction: number;
    velocity: ReturnType<typeof trackVelocity>;
  } | null>(null);
  const exitX = useRef(36);
  const [offset, setOffset] = useState<number>();
  function resetSwipe() {
    swipe.current = null;
    setOffset(undefined);
  }
  const paused = hovered || focused || offset !== undefined;
  const remaining = useRef(duration);
  const Icon = icons[variant];

  useEffect(() => {
    if (paused || duration <= 0) return;
    const start = performance.now();
    const timer = setTimeout(() => dismiss(id), remaining.current);
    return () => {
      clearTimeout(timer);
      // 同步暂停计时和进度条，离开后只等待剩余时长。
      remaining.current -= performance.now() - start;
    };
  }, [id, duration, dismiss, paused]);

  const hidden = reduced ? { opacity: 0 } : { opacity: 0, x: 36 };
  return (
    <motion.div
      data-variant={variant}
      className="sw-box sw-toast swell:touch-pan-y swell:pointer-events-auto swell:relative swell:flex swell:items-center swell:gap-3 swell:overflow-hidden swell:rounded-sw-panel swell:border swell:border-sw-line swell:bg-sw-surface swell:p-4 swell:text-sm swell:text-sw-ink swell:shadow-sw-modal"
      layout={reduced ? false : "position"}
      initial={hidden}
      animate={{ opacity: 1, x: 0 }}
      variants={{
        dismiss: () =>
          reduced ? { opacity: 0 } : { opacity: 0, x: exitX.current },
      }}
      exit="dismiss"
      transition={reduced ? { duration: 0 } : { ...spring, opacity: easeOut }}
      style={{
        translate: reduced ? undefined : (offset ?? 0) + "px",
        transition:
          reduced || offset !== undefined ? "none" : "translate 180ms ease-out",
      }}
      onPointerDown={(event) => {
        // 关闭按钮和消息中的交互元素保留原生点击行为。
        if (
          event.button !== 0 ||
          swipe.current ||
          (event.target as Element).closest(
            "button,a,input,select,textarea,[role=button]",
          )
        )
          return;
        swipe.current = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          direction: 0,
          velocity: trackVelocity(event.clientX, event.timeStamp),
        };
        setOffset(0);
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const start = swipe.current;
        if (!start || start.id !== event.pointerId) return;
        const dx = event.clientX - start.x;
        start.velocity(event.clientX, event.timeStamp);
        if (Math.abs(dx) <= Math.abs(event.clientY - start.y)) return;
        // 越过起点反向拖动时只压缩视觉位移，关闭判定始终用原始距离。
        if (!start.direction && Math.abs(dx) >= 4)
          start.direction = Math.sign(dx);
        setOffset(dx * start.direction < 0 ? rubberBand(dx) : dx);
      }}
      onPointerUp={(event) => {
        const start = swipe.current;
        if (!start || start.id !== event.pointerId) return;
        const dx = event.clientX - start.x;
        const vx = start.velocity(event.clientX, event.timeStamp);
        const flick =
          Math.abs(dx) > 20 + gestureTolerance && Math.abs(vx) > 500;
        if (
          (Math.abs(dx) >= 60 - gestureTolerance || flick) &&
          Math.abs(dx) > Math.abs(event.clientY - start.y)
        ) {
          swipe.current = null;
          // 快划跟随释放方向。AnimatePresence 保留最后的拖动偏移，退场只补足剩余距离。
          const direction = Math.sign(flick ? vx : dx);
          exitX.current =
            direction *
            Math.max(
              0,
              event.currentTarget.offsetWidth - direction * (offset ?? 0),
            );
          dismiss(id);
        } else resetSwipe();
      }}
      onPointerCancel={(event) => {
        if (swipe.current?.id === event.pointerId) resetSwipe();
      }}
      onLostPointerCapture={(event) => {
        if (swipe.current?.id === event.pointerId) resetSwipe();
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <Icon
        size={18}
        aria-hidden
        className="swell:shrink-0 swell:text-[color:var(--sw-toast-icon)]"
      />
      <div
        role={variant === "error" ? "alert" : "status"}
        className="swell:min-w-0 swell:flex-1 swell:wrap-anywhere"
      >
        {message}
      </div>
      <button
        type="button"
        className="sw-control sw-toast-close swell:inline-flex swell:items-center swell:justify-center swell:rounded-md swell:p-1 swell:text-sw-muted swell:hover:bg-sw-soft"
        aria-label="关闭提示"
        onClick={() => dismiss(id)}
      >
        <X size={16} aria-hidden />
      </button>
      {duration > 0 && !reduced && (
        <span
          aria-hidden="true"
          className="sw-countdown swell:absolute swell:inset-x-0 swell:bottom-0 swell:h-0.5 swell:origin-left swell:bg-[var(--sw-toast-color)]"
          style={{
            animationDuration: duration + "ms",
            animationPlayState: paused ? "paused" : "running",
          }}
        />
      )}
    </motion.div>
  );
}

export function Toaster({ className }: { className?: string }) {
  const items = useContext(Items);
  return (
    <div
      role="region"
      aria-label="通知"
      className={cn(
        "swell:pointer-events-none swell:fixed swell:right-[calc(1rem+var(--swell-safe-right))] swell:bottom-[calc(1rem+var(--swell-safe-bottom))] swell:z-[60] swell:flex swell:w-[min(22rem,calc(100%-2rem-var(--swell-safe-left)-var(--swell-safe-right)))] swell:flex-col swell:gap-3",
        className,
      )}
    >
      <AnimatePresence>
        {items.map((item) => (
          <Toast key={item.id} {...item} />
        ))}
      </AnimatePresence>
    </div>
  );
}
