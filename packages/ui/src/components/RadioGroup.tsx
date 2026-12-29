import * as Primitive from "@radix-ui/react-radio-group";
import { motion } from "motion/react";
import type { ComponentProps } from "react";
import { spring } from "../motion/presets.js";
import { useMotionPreference } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";

export type RadioGroupProps = ComponentProps<typeof Primitive.Root>;
export type RadioGroupItemProps = Omit<
  ComponentProps<typeof Primitive.Item>,
  "asChild" | "children"
>;

export function RadioGroup({
  className,
  orientation,
  ...props
}: RadioGroupProps) {
  return (
    <Primitive.Root
      {...props}
      orientation={orientation}
      className={cn(
        "sw-box swell:gap-3",
        orientation === "horizontal"
          ? "swell:flex swell:flex-wrap"
          : "swell:grid",
        className,
      )}
    />
  );
}

export function RadioGroupItem({ className, ...props }: RadioGroupItemProps) {
  return (
    <Primitive.Item
      {...props}
      className={cn(
        "sw-control swell:inline-flex swell:size-4 swell:shrink-0 swell:items-center swell:justify-center swell:rounded-full swell:border swell:border-sw-track swell:data-[state=checked]:border-sw-accent swell:disabled:opacity-50",
        className,
      )}
    >
      <Primitive.Indicator asChild forceMount>
        <Dot />
      </Primitive.Indicator>
    </Primitive.Item>
  );
}

function Dot(props: ComponentProps<"span"> & { "data-state"?: string }) {
  const reduced = useMotionPreference();
  const checked = props["data-state"] === "checked";
  const transition = reduced
    ? { duration: 0 }
    : { ...spring, damping: 21, reduceMotion: false };
  return (
    <span {...props} aria-hidden="true" className="swell:inline-flex">
      <motion.span
        className="sw-radio-dot swell:size-2.5 swell:rounded-full swell:bg-sw-accent"
        initial={false}
        animate={{
          scale: checked || reduced ? 1 : 0,
          opacity: checked ? 1 : 0,
        }}
        transition={transition}
      />
    </span>
  );
}
