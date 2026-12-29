import { useMemo, type AriaAttributes, type CSSProperties } from "react";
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
  value,
  locales,
  format,
  prefix,
  suffix,
  ...props
}: NumberCounterProps) {
  const formatter = useMemo(
    () => new Intl.NumberFormat(locales, format),
    [locales, format],
  );
  const classes = cn("swell:tabular-nums", className);
  // NumberFlow 逐位解析拉丁数字，其他数字系统会得到 NaN，保留本地化文本和前后缀。
  if (formatter.resolvedOptions().numberingSystem !== "latn") {
    return (
      <span {...props} className={classes}>
        {prefix}
        {formatter.format(value)}
        {suffix}
      </span>
    );
  }
  return (
    <NumberFlow
      {...props}
      value={value}
      locales={locales}
      format={format}
      prefix={prefix}
      suffix={suffix}
      className={classes}
      animated={animated && !reducedMotion}
      respectMotionPreference={reducedMotion === undefined}
    />
  );
}
