import * as RadixSwitch from "@radix-ui/react-switch";
import { motion } from "motion/react";
import type { ComponentProps } from "react";
import { press, spring } from "../motion/presets";
import { cn } from "../utils/cn";

export type SwitchProps = Omit<
  ComponentProps<typeof RadixSwitch.Root>,
  "asChild" | "children"
>;

export function Switch({ className, disabled, ...props }: SwitchProps) {
  return (
    <RadixSwitch.Root {...props} asChild disabled={disabled}>
      <motion.button
        {...(!disabled && press)}
        className={cn(
          "sw-control inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-sw-track p-[3px] transition-colors data-[state=checked]:justify-end data-[state=checked]:bg-sw-accent disabled:opacity-50",
          className,
        )}
      >
        {/* 交给 Radix 管理受控值和表单重置，按真实布局回弹，兼容不同宽度与 RTL。 */}
        <RadixSwitch.Thumb asChild>
          <motion.span
            className="block h-full aspect-square rounded-full bg-white shadow-sm"
            layout="position"
            transition={spring}
          />
        </RadixSwitch.Thumb>
      </motion.button>
    </RadixSwitch.Root>
  );
}
