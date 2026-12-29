import * as Primitive from "@radix-ui/react-separator";
import type { ComponentProps } from "react";
import { cn } from "../utils/cn.js";

export type SeparatorProps = ComponentProps<typeof Primitive.Root>;

export function Separator({
  orientation = "horizontal",
  decorative = true,
  className,
  ...props
}: SeparatorProps) {
  return (
    <Primitive.Root
      {...props}
      orientation={orientation}
      decorative={decorative}
      className={cn(
        "sw-box swell:shrink-0 swell:bg-sw-line",
        orientation === "vertical"
          ? "swell:w-px swell:self-stretch"
          : "swell:h-px swell:w-full",
        className,
      )}
    />
  );
}
