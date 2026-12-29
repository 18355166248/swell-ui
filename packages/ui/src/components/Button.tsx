import { cva, type VariantProps } from "class-variance-authority";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";
import { AnimatePresence, motion, type AnimationOptions } from "motion/react";
import type { ComponentProps, ReactNode } from "react";
import { press, spring, easeOut } from "../motion/presets.js";
import type { SwellElementProps } from "../motion/props.js";
import { useMotionPreference } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";

const buttonStyles = cva(
  "sw-control sw-button swell:relative swell:inline-flex swell:shrink-0 swell:items-center swell:justify-center swell:whitespace-nowrap swell:rounded-sw-control swell:font-medium swell:select-none swell:transition-colors swell:disabled:opacity-55 swell:[&_svg]:shrink-0 swell:[&_svg]:size-[1.15em]",
  {
    variants: {
      variant: {
        clean:
          "swell:border swell:border-sw-line swell:bg-sw-surface swell:text-sw-ink",
        raised: "swell:bg-sw-accent swell:text-sw-surface",
        cta: "swell:bg-sw-primary swell:text-sw-inverse",
        floating: "swell:bg-sw-accent swell:text-sw-surface",
        shimmer: "sw-shimmer swell:bg-sw-primary swell:text-sw-inverse",
        primary:
          "swell:bg-sw-primary swell:text-sw-inverse swell:enabled:hover:bg-sw-primary/85",
        secondary:
          "swell:bg-sw-soft swell:text-sw-ink swell:enabled:hover:bg-sw-line",
        outline:
          "swell:border swell:border-sw-line swell:text-sw-ink swell:enabled:hover:bg-sw-soft",
        ghost: "swell:text-sw-ink swell:enabled:hover:bg-sw-soft",
        danger:
          "swell:bg-sw-danger swell:text-white swell:enabled:hover:bg-sw-danger/90",
      },
      size: {
        sm: "swell:h-8 swell:px-3 swell:text-xs",
        md: "swell:h-10 swell:px-4 swell:text-sm",
        lg: "swell:h-12 swell:px-5 swell:text-base",
        icon: "swell:size-10 swell:text-base",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = SwellElementProps<"button"> &
  VariantProps<typeof buttonStyles> & {
    /** 提供前置图标时，加载和完成仅替换图标，按钮文字始终可见。 */
    startIcon?: ReactNode;
    loading?: boolean;
    success?: boolean;
  };

export function Button(props: ButtonProps) {
  return <ButtonSurface {...props} />;
}

// 波纹须直接以按钮为定位容器，文字层的 blur 滤镜会改变绝对定位原点。
export function ButtonSurface({
  overlay,
  startIcon,
  variant,
  size,
  loading,
  success,
  disabled,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps & { overlay?: ReactNode }) {
  const reduced = useMotionPreference();
  const visible = {
    opacity: 1,
    scale: 1,
    y: 0,
    filter: "blur(0px)",
    rotate: 0,
  };
  const hidden = reduced
    ? { ...visible, opacity: 0 }
    : {
        opacity: 0,
        scale: 0.86,
        y: 5,
        filter: "blur(4px)",
        rotate: size === "icon" ? -40 : 0,
      };
  // Motion 在挂载时缓存系统偏好，直接给每次过渡传入当前值，双向切换都无需重挂按钮。
  const transition = reduced
    ? { duration: 0, reduceMotion: true }
    : { ...spring, opacity: easeOut, filter: easeOut, reduceMotion: false };
  const pressTransition = {
    ...(props.transition ?? press.transition),
    reduceMotion: reduced,
  } satisfies AnimationOptions;
  const blocked = disabled || loading;
  const state = loading ? "loading" : success ? "success" : "idle";
  const inline = Boolean(startIcon);
  const feedback = loading ? (
    <LoaderCircle className="swell:motion-safe:animate-sw-spin" />
  ) : (
    <Check />
  );
  return (
    <motion.button
      {...props}
      onTap={blocked ? undefined : props.onTap}
      whileHover={
        reduced
          ? undefined
          : (props.whileHover ?? (blocked ? undefined : press.whileHover))
      }
      whileTap={
        reduced
          ? undefined
          : (props.whileTap ?? (blocked ? undefined : press.whileTap))
      }
      transition={pressTransition}
      type={type}
      disabled={blocked}
      aria-busy={loading || undefined}
      data-variant={variant ?? "primary"}
      data-status={state}
      className={cn(
        buttonStyles({ variant, size }),
        inline && "sw-inline-feedback",
        className,
      )}
    >
      {overlay}
      {/* 保留原内容参与布局和可访问名称计算，状态图标不改变按钮宽度。 */}
      <motion.span
        className="swell:inline-flex swell:items-center swell:justify-center swell:gap-2"
        initial={false}
        animate={inline || state === "idle" ? visible : hidden}
        transition={transition}
      >
        {inline ? (
          <>
            <span aria-hidden="true" className="sw-start-icon">
              {state === "idle" ? startIcon : feedback}
            </span>
            <span className="sw-button-label">{children}</span>
          </>
        ) : (
          children
        )}
        {variant === "cta" && size !== "icon" && (
          <span aria-hidden="true" className="sw-cta-arrow">
            <ArrowRight />
          </span>
        )}
      </motion.span>
      <AnimatePresence initial={false} mode="popLayout">
        {!inline && state !== "idle" && (
          <motion.span
            key={state}
            aria-hidden="true"
            className="swell:absolute swell:inset-0 swell:inline-flex swell:items-center swell:justify-center"
            initial={hidden}
            animate={visible}
            exit={hidden}
            transition={transition}
          >
            {feedback}
          </motion.span>
        )}
      </AnimatePresence>
      {state !== "idle" && (
        <span className="swell:sr-only" role="status">
          {loading ? "处理中" : "已完成"}
        </span>
      )}
    </motion.button>
  );
}

export type ShimmerButtonProps = Omit<ButtonProps, "variant">;

export function ShimmerButton(props: ShimmerButtonProps) {
  return <Button {...props} variant="shimmer" />;
}

export type ButtonGroupProps = ComponentProps<"div"> & {
  "aria-label": string;
};

// 同组操作仍是独立按钮，保留原生 Tab 顺序和各自的禁用状态。
export function ButtonGroup({ className, ...props }: ButtonGroupProps) {
  return (
    <div
      {...props}
      role="group"
      className={cn("sw-button-group swell:inline-flex", className)}
    />
  );
}
