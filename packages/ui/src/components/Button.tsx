import { cva, type VariantProps } from "class-variance-authority";
import { Check, LoaderCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { press, spring, easeOut } from "../motion/presets.js";
import type { SwellElementProps } from "../motion/props.js";
import { cn } from "../utils/cn.js";

const buttonStyles = cva(
  "sw-control swell:relative swell:inline-flex swell:shrink-0 swell:items-center swell:justify-center swell:whitespace-nowrap swell:rounded-sw-control swell:font-medium swell:select-none swell:transition-colors swell:disabled:opacity-55 swell:[&_svg]:shrink-0 swell:[&_svg]:size-[1.15em]",
  {
    variants: {
      variant: {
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
    loading?: boolean;
    success?: boolean;
  };

export function Button({
  variant,
  size,
  loading,
  success,
  disabled,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  const blocked = disabled || loading;
  const state = loading ? "loading" : success ? "success" : "idle";
  return (
    <motion.button
      {...(!blocked && press)}
      {...props}
      type={type}
      disabled={blocked}
      aria-busy={loading || undefined}
      data-status={state}
      className={cn(buttonStyles({ variant, size }), className)}
    >
      {/* 保留原内容参与布局和可访问名称计算，状态图标不改变按钮宽度。 */}
      <motion.span
        className="swell:inline-flex swell:items-center swell:justify-center swell:gap-2"
        initial={false}
        animate={{ opacity: state === "idle" ? 1 : 0 }}
        transition={easeOut}
      >
        {children}
      </motion.span>
      <AnimatePresence>
        {state !== "idle" && (
          <motion.span
            key={state}
            aria-hidden="true"
            className="swell:absolute swell:inset-0 swell:inline-flex swell:items-center swell:justify-center"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={spring}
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
    </motion.button>
  );
}
