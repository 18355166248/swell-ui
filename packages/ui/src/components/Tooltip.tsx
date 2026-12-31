import * as RadixTooltip from "@radix-ui/react-tooltip";
import { motion, useIsPresent } from "motion/react";
import {
  createContext,
  useContext,
  useState,
  type ComponentProps,
} from "react";
import { exitInteraction } from "../utils/exitInteraction.js";
import { cn } from "../utils/cn.js";
import {
  LayerPresence,
  useLayerMotion,
  surfaceClass,
  type LayerProps,
} from "./Layer.js";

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
> &
  LayerProps & {
    showArrow?: boolean;
    container?: RadixTooltip.TooltipPortalProps["container"];
  };

export function TooltipContent({
  disableExitAnimation,
  ...props
}: TooltipContentProps) {
  const open = useContext(OpenContext);
  return (
    <LayerPresence open={open} disableExitAnimation={disableExitAnimation}>
      <TooltipPanel disableExitAnimation={disableExitAnimation} {...props} />
    </LayerPresence>
  );
}

function TooltipPanel({
  disableExitAnimation,
  showArrow = false,
  surface = "default",
  children,
  container,
  className,
  side = "top",
  sideOffset = 7,
  ...props
}: TooltipContentProps) {
  const present = useIsPresent();
  const layerMotion = useLayerMotion(disableExitAnimation);
  return (
    <RadixTooltip.Portal container={container} forceMount>
      <RadixTooltip.Content
        asChild
        side={side}
        sideOffset={sideOffset}
        collisionPadding={8}
        {...props}
        data-surface={surface}
        {...(!present && exitInteraction)}
        style={
          present ? props.style : { ...props.style, pointerEvents: "none" }
        }
        className={cn(
          "sw-box sw-floating swell:z-50 swell:min-w-0 swell:wrap-anywhere swell:max-w-[min(20rem,var(--radix-tooltip-content-available-width))] swell:origin-[var(--radix-tooltip-content-transform-origin)] swell:rounded-lg swell:bg-sw-primary swell:px-3 swell:py-2 swell:text-xs swell:text-sw-inverse swell:shadow-sw-raised",
          surfaceClass(surface),
          surface !== "default" &&
            "swell:border swell:bg-sw-surface swell:text-sw-ink",
          className,
        )}
      >
        <motion.div {...layerMotion}>
          {/* 滚动区只包裹正文，避免裁掉伸出面板的箭头。 */}
          <div className="swell:min-w-0 swell:max-h-[calc(var(--radix-tooltip-content-available-height)-1rem-2px)] swell:overflow-y-auto">
            {children}
          </div>
          {showArrow && (
            <RadixTooltip.Arrow
              aria-hidden="true"
              className={
                surface === "default"
                  ? "swell:fill-sw-primary"
                  : "swell:fill-sw-surface"
              }
            />
          )}
        </motion.div>
      </RadixTooltip.Content>
    </RadixTooltip.Portal>
  );
}
