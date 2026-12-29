import {
  motion,
  useMotionTemplate,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  createContext,
  useContext,
  useLayoutEffect,
  type ReactNode,
} from "react";
import { spring } from "../motion/presets.js";
import { useMotionPreference as useReducedMotion } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";
import { surfaceClass, type Surface } from "./Layer.js";

const Depth = createContext<MotionValue<number> | null>(null);

export type TiltCard3DProps = {
  children: ReactNode;
  className?: string;
  surface?: Surface;
  maxTilt?: number;
  perspective?: number;
};

export type TiltCard3DItemProps = {
  children: ReactNode;
  className?: string;
  translateZ?: number;
};

export function TiltCard3D({
  children,
  className,
  surface = "default",
  maxTilt = 12,
  perspective = 850,
}: TiltCard3DProps) {
  const reduced = useReducedMotion();
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);
  const depth = useSpring(0, spring);
  const rotateX = useTransform(y, (v) => -v * maxTilt);
  const rotateY = useTransform(x, (v) => v * maxTilt);
  const lightX = useTransform(x, (v) => (v + 1) * 50);
  const lightY = useTransform(y, (v) => (v + 1) * 50);
  const background = useMotionTemplate`radial-gradient(circle at ${lightX}% ${lightY}%, #ffffff45, transparent 65%)`;
  useLayoutEffect(() => {
    if (reduced) {
      x.jump(0);
      y.jump(0);
      depth.jump(0);
    }
  }, [reduced, x, y, depth]);
  function reset() {
    x.set(0);
    y.set(0);
    depth.set(0);
  }
  return (
    <div
      className="swell:inline-grid swell:max-w-full"
      style={{ perspective: reduced ? undefined : perspective }}
      onPointerMove={(event) => {
        if (reduced || event.pointerType === "touch") return;
        const box = event.currentTarget.getBoundingClientRect();
        if (!box.width || !box.height) return;
        x.set((2 * (event.clientX - box.left)) / box.width - 1);
        y.set((2 * (event.clientY - box.top)) / box.height - 1);
        depth.set(1);
      }}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      <motion.div
        data-surface={surface}
        className={cn(
          "sw-box swell:relative swell:rounded-sw-panel swell:border swell:border-sw-line swell:bg-sw-surface swell:p-5 swell:text-sw-ink swell:shadow-sw-raised",
          surfaceClass(surface),
          className,
        )}
        style={{ transformStyle: "preserve-3d", rotateX, rotateY }}
      >
        <Depth.Provider value={depth}>{children}</Depth.Provider>
        {!reduced && (
          <motion.div
            aria-hidden="true"
            className="swell:pointer-events-none swell:absolute swell:inset-0 swell:rounded-[inherit]"
            style={{ background, opacity: depth }}
          />
        )}
      </motion.div>
    </div>
  );
}

export function TiltCard3DItem({
  children,
  className,
  translateZ = 30,
}: TiltCard3DItemProps) {
  const depth = useContext(Depth);
  const z = useTransform(() => (depth?.get() ?? 0) * translateZ);
  return (
    <motion.div className={className} style={{ z }}>
      {children}
    </motion.div>
  );
}
