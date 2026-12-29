import { cva, type VariantProps } from "class-variance-authority";
import { Check, LoaderCircle } from "lucide-react";
import { AnimatePresence, motion, type HTMLMotionProps } from "motion/react";
import { press, spring, easeOut } from "../motion/presets";
import { cn } from "../utils/cn";

const buttonStyles = cva(
  "sw-control relative inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-sw-control font-medium select-none transition-colors disabled:opacity-55 [&_svg]:shrink-0 [&_svg]:size-[1.15em]",
  {
    variants: {
      variant: {
        primary: "bg-sw-primary text-sw-inverse enabled:hover:bg-sw-primary/85",
        secondary: "bg-sw-soft text-sw-ink enabled:hover:bg-sw-line",
        outline: "border border-sw-line text-sw-ink enabled:hover:bg-sw-soft",
        ghost: "text-sw-ink enabled:hover:bg-sw-soft",
        danger: "bg-sw-danger text-white enabled:hover:bg-sw-danger/90",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-5 text-base",
        icon: "size-10 text-base",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = HTMLMotionProps<"button"> &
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
        className="inline-flex items-center justify-center gap-2"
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
            className="absolute inset-0 inline-flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={spring}
          >
            {loading ? (
              <LoaderCircle className="motion-safe:animate-sw-spin" />
            ) : (
              <Check />
            )}
          </motion.span>
        )}
      </AnimatePresence>
      {state !== "idle" && (
        <span className="sr-only" role="status">
          {loading ? "处理中" : "已完成"}
        </span>
      )}
    </motion.button>
  );
}
