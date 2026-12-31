import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { cn } from "../../utils/cn.js";

const icons = {
  default: Info,
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  destructive: CircleAlert,
};
const tones = {
  default: "swell:text-sw-muted",
  info: "swell:text-sw-accent",
  success: "swell:text-[color:var(--sw-success-text)]",
  warning: "swell:text-[color:var(--sw-warning-text)]",
  destructive: "swell:text-[var(--sw-danger-text)]",
};
export type AlertProps = ComponentProps<"div"> & {
  variant?: keyof typeof tones;
  closable?: boolean;
  onClose?: () => void;
};
export function Alert({
  variant = "default",
  closable = false,
  onClose,
  children,
  className,
  ...props
}: AlertProps) {
  const [closed, setClosed] = useState(false);
  if (closed) return null;
  const Icon = icons[variant];
  return (
    <div
      role={
        variant === "destructive" || variant === "warning" ? "alert" : "status"
      }
      {...props}
      data-variant={variant}
      className={cn(
        "sw-box swell:flex swell:items-start swell:gap-3 swell:rounded-sw-control swell:border swell:border-current/25 swell:bg-current/5 swell:p-3 swell:text-sm",
        tones[variant],
        className,
      )}
    >
      <Icon size={18} aria-hidden className="swell:mt-0.5 swell:shrink-0" />
      <div className="swell:min-w-0 swell:flex-1 swell:text-sw-ink">
        {children}
      </div>
      {closable && (
        <button
          type="button"
          className="sw-control swell:rounded swell:p-0.5 swell:text-sw-muted swell:hover:text-sw-ink"
          aria-label="关闭提示"
          onClick={() => {
            setClosed(true);
            onClose?.();
          }}
        >
          <X size={16} aria-hidden />
        </button>
      )}
    </div>
  );
}
export function AlertTitle({ className, ...props }: ComponentProps<"div">) {
  return <div {...props} className={cn("swell:font-semibold", className)} />;
}
export function AlertDescription({
  className,
  ...props
}: ComponentProps<"div">) {
  return <div {...props} className={cn("swell:text-sw-muted", className)} />;
}
