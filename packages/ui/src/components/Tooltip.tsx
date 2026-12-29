import * as RadixTooltip from "@radix-ui/react-tooltip";
import { AnimatePresence, motion } from "motion/react";
import {
  createContext,
  useContext,
  useState,
  type ComponentProps,
} from "react";
import { spring, easeOut } from "../motion/presets.js";
import { useMotionPreference } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";

export const TooltipProvider = RadixTooltip.Provider;
export const TooltipTrigger = RadixTooltip.Trigger;
const OpenContext = createContext(false);

export type TooltipProps = RadixTooltip.TooltipProps;

export function Tooltip({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  ...props
}: TooltipProps) {
  const [internal, setInternal] = useState(defaultOpen);
  const visible = open ?? internal;
  return (
    <RadixTooltip.Root
      {...props}
      open={visible}
      onOpenChange={(next) => {
        if (open === undefined) setInternal(next);
        onOpenChange?.(next);
      }}
    >
      <OpenContext.Provider value={visible}>{children}</OpenContext.Provider>
    </RadixTooltip.Root>
  );
}

export type TooltipContentProps = Omit<
  ComponentProps<typeof RadixTooltip.Content>,
  "asChild" | "forceMount"
> & {
  container?: RadixTooltip.TooltipPortalProps["container"];
};

export function TooltipContent({
  children,
  container,
  className,
  side = "top",
  sideOffset = 7,
  ...props
}: TooltipContentProps) {
  const open = useContext(OpenContext);
  const reduced = useMotionPreference();
  const offset = {
    top: { y: 4 },
    bottom: { y: -4 },
    left: { x: 4 },
    right: { x: -4 },
  };
  const hidden = reduced
    ? { opacity: 0 }
    : { opacity: 0, scale: 0.95, ...offset[side] };
  return (
    <AnimatePresence>
      {open && (
        <RadixTooltip.Portal key="tooltip" container={container} forceMount>
          <RadixTooltip.Content
            asChild
            side={side}
            sideOffset={sideOffset}
            {...props}
            className={cn(
              "sw-box swell:z-50 swell:max-w-[min(20rem,var(--radix-tooltip-content-available-width))] swell:origin-[var(--radix-tooltip-content-transform-origin)] swell:rounded-lg swell:bg-sw-primary swell:px-3 swell:py-2 swell:text-xs swell:text-sw-inverse swell:shadow-sw-raised",
              className,
            )}
          >
            <motion.div
              initial={hidden}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              exit={hidden}
              transition={{ ...spring, opacity: easeOut }}
            >
              {children}
            </motion.div>
          </RadixTooltip.Content>
        </RadixTooltip.Portal>
      )}
    </AnimatePresence>
  );
}
