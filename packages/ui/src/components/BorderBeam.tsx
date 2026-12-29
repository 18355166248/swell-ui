import { cn } from "../utils/cn.js";

export type BorderBeamProps = {
  color?: string;
  size?: number;
  duration?: number;
  className?: string;
};

export function BorderBeam({
  color = "var(--sw-accent)",
  size = 120,
  duration = 5,
  className,
}: BorderBeamProps) {
  return (
    <span aria-hidden="true" className={cn("sw-beam", className)}>
      <span
        style={{
          color,
          width: size,
          height: size,
          animationDuration: duration + "s",
        }}
      />
    </span>
  );
}
