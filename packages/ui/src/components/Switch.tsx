import * as RadixSwitch from "@radix-ui/react-switch";
import { motion } from "motion/react";
import type { ComponentProps } from "react";
import { spring } from "../motion/presets.js";
import { cn } from "../utils/cn.js";

export type SwitchProps = Omit<
  ComponentProps<typeof RadixSwitch.Root>,
  "asChild" | "children"
>;

export function Switch({ className, disabled, ...props }: SwitchProps) {
  return (
    <RadixSwitch.Root {...props} asChild disabled={disabled}>
      <motion.button
        className={cn(
          "sw-control sw-switch swell:inline-flex swell:h-6 swell:w-11 swell:shrink-0 swell:items-center swell:rounded-full swell:bg-sw-track swell:p-[3px] swell:transition-colors swell:data-[state=checked]:justify-end swell:data-[state=checked]:bg-sw-accent swell:disabled:opacity-50",
          className,
        )}
      >
        {/* 交给 Radix 管理受控值和表单重置，按真实布局回弹，兼容不同宽度与 RTL。 */}
        <RadixSwitch.Thumb asChild>
          <motion.span
            className="sw-thumb swell:block swell:h-full swell:aspect-square swell:rounded-full swell:bg-white swell:data-[state=checked]:bg-sw-on-accent"
            layout="position"
            transition={{ ...spring, stiffness: 550, damping: 25 }}
          />
        </RadixSwitch.Thumb>
      </motion.button>
    </RadixSwitch.Root>
  );
}
