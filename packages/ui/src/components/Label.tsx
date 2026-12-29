import * as RadixLabel from "@radix-ui/react-label";
import type { ComponentProps } from "react";
import { cn } from "../utils/cn.js";

export type LabelProps = ComponentProps<typeof RadixLabel.Root>;

export function Label({ className, ...props }: LabelProps) {
  return (
    <RadixLabel.Root
      {...props}
      className={cn(
        "swell:inline-flex swell:items-center swell:gap-2 swell:text-sm swell:font-medium swell:text-sw-ink swell:select-none swell:peer-disabled:cursor-not-allowed swell:peer-disabled:opacity-50 swell:has-disabled:cursor-not-allowed swell:has-disabled:opacity-50",
        className,
      )}
    />
  );
}
