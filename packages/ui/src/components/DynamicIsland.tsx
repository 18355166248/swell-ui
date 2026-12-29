import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { easeOut, spring } from "../motion/presets.js";
import { useMotionPreference as useReducedMotion } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";
import { surfaceClass, type Surface } from "./Layer.js";

const contentClass =
  "swell:inline-flex swell:min-w-0 swell:items-center swell:gap-2 swell:[overflow-wrap:anywhere]";

const sizes = {
  sm: "swell:min-h-9 swell:px-4 swell:py-2 swell:text-xs",
  md: "swell:min-h-12 swell:px-5 swell:py-3 swell:text-sm",
  lg: "swell:min-h-16 swell:px-6 swell:py-4 swell:text-base",
};

export type DynamicIslandState<T extends string = string> = {
  value: T;
  content: ReactNode;
  size?: keyof typeof sizes;
};

export type DynamicIslandProps<T extends string = string> = {
  surface?: Surface;
  className?: string;
  "aria-label"?: string;
} & (
  | {
      states: readonly DynamicIslandState<T>[];
      state?: T;
      defaultState?: T;
      onStateChange?: (state: T) => void;
    }
  | {
      states?: never;
      children: ReactNode;
      expandedContent: ReactNode;
      expanded?: boolean;
      defaultExpanded?: boolean;
      onExpandedChange?: (expanded: boolean) => void;
    }
);

export function DynamicIsland<T extends string>(props: DynamicIslandProps<T>) {
  const { surface = "default", className } = props;
  const reduced = useReducedMotion();
  const [internal, setInternal] = useState(() =>
    props.states ? props.defaultState : undefined,
  );
  const [expanded, setExpanded] = useState(
    () => !props.states && !!props.defaultExpanded,
  );
  const open = !props.states && (props.expanded ?? expanded);
  const index = props.states
    ? Math.max(
        0,
        props.states.findIndex(
          (item) => item.value === (props.state ?? internal),
        ),
      )
    : 0;
  const current = props.states
    ? props.states[index]
    : {
        value: open ? "expanded" : "compact",
        content: open ? props.expandedContent : props.children,
        size: open ? ("lg" as const) : ("sm" as const),
      };
  if (!current) return null;
  function advance() {
    if (props.states) {
      const next = props.states[(index + 1) % props.states.length].value;
      if (props.state === undefined) setInternal(next);
      props.onStateChange?.(next);
    } else {
      if (props.expanded === undefined) setExpanded(!open);
      props.onExpandedChange?.(!open);
    }
  }

  return (
    <motion.button
      type="button"
      layout={!reduced}
      transition={reduced ? { duration: 0 } : spring}
      data-state={current.value}
      data-surface={surface}
      aria-label={props["aria-label"]}
      aria-expanded={props.states ? undefined : open}
      onClick={advance}
      style={{ borderRadius: 40 }}
      className={cn(
        "sw-control swell:relative swell:inline-grid swell:max-w-full swell:place-items-center swell:overflow-hidden swell:border swell:border-sw-line swell:bg-sw-primary swell:font-medium swell:text-sw-inverse swell:shadow-sw-raised",
        sizes[current.size ?? "md"],
        surfaceClass(surface),
        className,
      )}
    >
      {reduced ? (
        <span className={contentClass}>{current.content}</span>
      ) : (
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={current.value}
            className={contentClass}
            initial={{ opacity: 0, filter: "blur(6px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(6px)" }}
            transition={easeOut}
          >
            {current.content}
          </motion.span>
        </AnimatePresence>
      )}
    </motion.button>
  );
}
