import { Card, type CardProps } from "./Card.js";
import { cn } from "../utils/cn.js";
import type { CSSProperties } from "react";

export type SpotlightCardProps = CardProps & {
  color?: string;
  radius?: number;
};

export function SpotlightCard({
  color = "var(--sw-accent)",
  radius = 240,
  className,
  style,
  onPointerMove,
  ...props
}: SpotlightCardProps) {
  return (
    <Card
      {...props}
      className={cn("sw-spotlight", className)}
      style={
        {
          "--sw-light": color,
          "--sw-radius": radius + "px",
          ...style,
        } as CSSProperties
      }
      onPointerMove={(event) => {
        onPointerMove?.(event);
        const node = event.currentTarget;
        const rect = node.getBoundingClientRect();
        node.style.setProperty("--sw-x", event.clientX - rect.left + "px");
        node.style.setProperty("--sw-y", event.clientY - rect.top + "px");
      }}
    />
  );
}
