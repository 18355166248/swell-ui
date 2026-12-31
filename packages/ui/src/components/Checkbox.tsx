import * as RadixCheckbox from "@radix-ui/react-checkbox";
import { Check, Minus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ComponentProps } from "react";
import { spring } from "../motion/presets.js";
import { useMotionPreference } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";

export type CheckboxProps = Omit<
  ComponentProps<typeof RadixCheckbox.Root>,
  "children" | "asChild"
>;

export function Checkbox({ className, ...props }: CheckboxProps) {
  return (
    <RadixCheckbox.Root
      {...props}
      className={cn(
        "sw-control swell:peer swell:inline-flex swell:size-4 swell:shrink-0 swell:items-center swell:justify-center swell:rounded-sm swell:border swell:border-sw-track swell:text-sw-on-accent swell:transition-colors swell:data-[state=checked]:border-sw-accent swell:data-[state=checked]:bg-sw-accent swell:data-[state=indeterminate]:border-sw-accent swell:data-[state=indeterminate]:bg-sw-accent swell:disabled:opacity-50",
        className,
      )}
    >
      {/* 直接读取 Radix 传给插槽的状态，让表单重置和受控更新使用同一套动画。 */}
      <RadixCheckbox.Indicator forceMount asChild>
        <Indicator />
      </RadixCheckbox.Indicator>
    </RadixCheckbox.Root>
  );
}

function Indicator({
  "data-state": state,
  ...props
}: ComponentProps<"span"> & {
  "data-state"?: "checked" | "indeterminate" | "unchecked";
}) {
  const reduced = useMotionPreference();
  const transition = reduced
    ? { duration: 0 }
    : { ...spring, damping: 22, reduceMotion: false };
  const hidden = { opacity: 0, scale: reduced ? 1 : 0.45 };
  const Icon = state === "indeterminate" ? Minus : Check;
  return (
    <span
      {...props}
      aria-hidden="true"
      data-state={state}
      className="swell:grid swell:place-items-center"
    >
      <AnimatePresence initial={false}>
        {state !== "unchecked" && (
          <motion.span
            key={state}
            className="swell:col-start-1 swell:row-start-1 swell:inline-flex"
            initial={hidden}
            animate={{ opacity: 1, scale: 1 }}
            exit={hidden}
            transition={transition}
          >
            <Icon size={14} strokeWidth={3} />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
