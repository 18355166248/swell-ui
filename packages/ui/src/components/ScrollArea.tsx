import * as Primitive from "@radix-ui/react-scroll-area";
import type { ComponentProps, Ref } from "react";
import { cn } from "../utils/cn.js";

export type ScrollAreaProps = Omit<
  ComponentProps<typeof Primitive.Root>,
  "asChild"
> & {
  orientation?: "vertical" | "horizontal" | "both";
  viewportRef?: Ref<HTMLDivElement>;
  viewportClassName?: string;
};

export function ScrollArea({
  children,
  className,
  orientation = "vertical",
  viewportRef,
  viewportClassName,
  onScroll,
  ...props
}: ScrollAreaProps) {
  return (
    <Primitive.Root
      {...props}
      className={cn(
        "sw-box sw-scroll-area swell:min-h-0 swell:overflow-hidden",
        className,
      )}
    >
      <Primitive.Viewport
        ref={viewportRef}
        onScroll={onScroll}
        tabIndex={0}
        disableImplicitContentElement
        className={cn(
          "sw-scroll-viewport swell:size-full swell:rounded-[inherit] swell:focus-visible:outline-2 swell:focus-visible:-outline-offset-2 swell:focus-visible:outline-sw-accent",
          viewportClassName,
        )}
      >
        {/* 避免默认 table 布局被长行撑宽，影响虚拟列表测量。 */}
        <Primitive.Content
          style={
            orientation === "vertical"
              ? { display: "block" }
              : { display: "block", width: "max-content", minWidth: "100%" }
          }
        >
          {children}
        </Primitive.Content>
      </Primitive.Viewport>
      {(["vertical", "horizontal"] as const).map(
        (axis) =>
          (orientation === axis || orientation === "both") && (
            <Primitive.Scrollbar
              key={axis}
              orientation={axis}
              className={cn(
                "sw-box sw-scrollbar swell:flex swell:touch-none swell:p-0.5 swell:select-none",
                axis === "vertical"
                  ? "swell:w-2.5"
                  : "swell:h-2.5 swell:flex-col",
              )}
            >
              <Primitive.Thumb className="sw-scroll-thumb swell:flex-1 swell:rounded-full swell:bg-sw-track/45 swell:motion-safe:transition-colors swell:hover:bg-sw-track/75 swell:active:bg-sw-track" />
            </Primitive.Scrollbar>
          ),
      )}
      {orientation === "both" && <Primitive.Corner />}
    </Primitive.Root>
  );
}
