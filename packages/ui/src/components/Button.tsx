import { Slot, Slottable } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, LoaderCircle } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useComposedRefs,
  type AnimationOptions,
} from "motion/react";
import type { ReactNode, ReactElement, Ref } from "react";
import { press, spring, easeOut } from "../motion/presets.js";
import type { SwellElementProps } from "../motion/props.js";
import { useMotionPreference } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";

const MotionSlot = motion.create(Slot);
const primary =
  "swell:bg-sw-primary swell:text-sw-inverse swell:not-disabled:hover:bg-sw-primary/85";
const danger =
  "swell:bg-sw-danger swell:text-white swell:not-disabled:hover:bg-sw-danger/90";
const buttonStyles = cva(
  "sw-control sw-button swell:relative swell:inline-flex swell:shrink-0 swell:items-center swell:justify-center swell:whitespace-nowrap swell:rounded-sw-control swell:font-medium swell:select-none swell:transition-colors swell:disabled:opacity-55 swell:[&_svg]:shrink-0 swell:[&_svg]:size-[1.15em]",
  {
    variants: {
      variant: {
        shimmer: "sw-shimmer swell:bg-sw-primary swell:text-sw-inverse",
        primary,
        default: primary,
        secondary:
          "swell:bg-sw-soft swell:text-sw-ink swell:not-disabled:hover:bg-sw-line",
        outline:
          "swell:border swell:border-sw-line swell:text-sw-ink swell:not-disabled:hover:bg-sw-soft",
        ghost: "swell:text-sw-ink swell:not-disabled:hover:bg-sw-soft",
        danger,
        destructive: danger,
        link: "swell:text-sw-accent swell:underline-offset-4 swell:not-disabled:hover:underline",
      },
      size: {
        xs: "swell:h-6 swell:px-2 swell:text-xs",
        sm: "swell:h-8 swell:px-3 swell:text-xs",
        md: "swell:h-10 swell:px-4 swell:text-sm",
        lg: "swell:h-12 swell:px-5 swell:text-base",
        "icon-xs": "swell:size-6 swell:text-xs",
        "icon-sm": "swell:size-8 swell:text-sm",
        "icon-lg": "swell:size-12 swell:text-lg",
        icon: "swell:size-10 swell:text-base",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = SwellElementProps<"button"> &
  VariantProps<typeof buttonStyles> & {
    asChild?: boolean;
    loading?: boolean;
    success?: boolean;
  };

type SlottedButtonProps = Omit<ButtonProps, "asChild" | "ref"> & {
  asChild: true;
  ref?: Ref<HTMLElement>;
};

export function Button(props: SlottedButtonProps): ReactElement;
export function Button(props: ButtonProps): ReactElement;
export function Button({ ref, ...props }: ButtonProps | SlottedButtonProps) {
  const forwardedRef = useComposedRefs<HTMLElement>(ref);
  return <ButtonSurface {...props} ref={forwardedRef} />;
}

// 波纹须直接以按钮为定位容器，文字层的 blur 滤镜会改变绝对定位原点。
export function ButtonSurface({
  overlay,
  asChild,
  variant,
  size,
  loading,
  success,
  disabled,
  type,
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
        rotate: size?.startsWith("icon") ? -40 : 0,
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
  const Surface = asChild ? MotionSlot : motion.button;
  const label = (content: ReactNode) => (
    <motion.span
      className="swell:inline-flex swell:items-center swell:justify-center swell:gap-2"
      initial={false}
      animate={state === "idle" ? visible : hidden}
      transition={transition}
    >
      {content}
    </motion.span>
  );
  return (
    <Surface
      {...props}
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
      type={asChild ? type : (type ?? "button")}
      disabled={asChild ? undefined : blocked}
      {...(asChild &&
        blocked && {
          "aria-disabled": true,
          tabIndex: -1,
          onClickCapture: (event: React.MouseEvent) => {
            event.preventDefault();
            event.stopPropagation();
          },
        })}
      aria-busy={loading || undefined}
      data-variant={variant ?? "primary"}
      data-status={state}
      className={cn(buttonStyles({ variant, size }), className)}
    >
      {overlay}
      {/* 插槽只替换子元素的内容，保留原节点、事件和 ref，加载时继续占位。 */}
      {asChild ? (
        <Slottable child={children}>{label}</Slottable>
      ) : (
        label(children)
      )}
      <AnimatePresence initial={false} mode="popLayout">
        {state !== "idle" && (
          <motion.span
            key={state}
            aria-hidden="true"
            className="swell:absolute swell:inset-0 swell:inline-flex swell:items-center swell:justify-center"
            initial={hidden}
            animate={visible}
            exit={hidden}
            transition={transition}
          >
            {loading ? (
              <LoaderCircle className="swell:motion-safe:animate-sw-spin" />
            ) : (
              <Check />
            )}
          </motion.span>
        )}
      </AnimatePresence>
      {state !== "idle" && (
        <span className="swell:sr-only" role="status">
          {loading ? "处理中" : "已完成"}
        </span>
      )}
    </Surface>
  );
}

export type ShimmerButtonProps = Omit<ButtonProps, "variant">;

export function ShimmerButton(props: ShimmerButtonProps) {
  return <Button {...props} variant="shimmer" />;
}
