import type { AriaAttributes, CSSProperties } from "react";
import NumberFlow from "@number-flow/react";
import { cn } from "../utils/cn.js";

// NumberFlow 的声明含无扩展名的内部引用。公开边界只依赖 React 和 Intl，兼容 NodeNext。
export type NumberCounterProps = AriaAttributes & {
  value: number;
  className?: string;
  style?: CSSProperties;
  locales?: Intl.LocalesArgument;
  format?: Omit<Intl.NumberFormatOptions, "notation"> & {
    notation?: "standard" | "compact";
  };
  prefix?: string;
  suffix?: string;
  animated?: boolean;
  reducedMotion?: boolean;
};

export function NumberCounter({
  reducedMotion,
  animated = true,
  className,
  ...props
}: NumberCounterProps) {
  return (
    <NumberFlow
      {...props}
      className={cn("swell:tabular-nums", className)}
      animated={animated && !reducedMotion}
      respectMotionPreference={reducedMotion === undefined}
    />
  );
}
