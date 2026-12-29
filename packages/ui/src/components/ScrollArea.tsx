import * as Primitive from "@radix-ui/react-scroll-area";
import type { ComponentProps, Ref } from "react";
import { cn } from "../utils/cn.js";

export type ScrollAreaProps = Omit<
  ComponentProps<typeof Primitive.Root>,
  "asChild"
> & {
  viewportRef?: Ref<HTMLDivElement>;
  viewportClassName?: string;
};

export function ScrollArea({
  children,
  className,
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
        <Primitive.Content style={{ display: "block" }}>
          {children}
        </Primitive.Content>
      </Primitive.Viewport>
      <Primitive.Scrollbar
        orientation="vertical"
        className="sw-box sw-scrollbar swell:flex swell:w-2.5 swell:touch-none swell:p-0.5 swell:select-none"
      >
        <Primitive.Thumb className="sw-scroll-thumb swell:flex-1 swell:rounded-full swell:bg-sw-track/45 swell:motion-safe:transition-colors swell:hover:bg-sw-track/75 swell:active:bg-sw-track" />
      </Primitive.Scrollbar>
    </Primitive.Root>
  );
}
