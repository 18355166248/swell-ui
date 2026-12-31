import * as Primitive from "@radix-ui/react-context-menu";
import type { ComponentProps } from "react";
import { blockDisabledMenuTrigger, createMenuParts } from "./Menu.js";

export function ContextMenuTrigger({
  onPointerDown,
  onContextMenu,
  ...props
}: ComponentProps<typeof Primitive.Trigger>) {
  return (
    <Primitive.Trigger
      {...props}
      onPointerDown={(event) => {
        if (blockDisabledMenuTrigger(event)) return;
        onPointerDown?.(event);
      }}
      onContextMenu={(event) => {
        if (blockDisabledMenuTrigger(event)) return;
        onContextMenu?.(event);
      }}
    />
  );
}
export const ContextMenuGroup = Primitive.Group;
export const {
  Menu: ContextMenu,
  Content: ContextMenuContent,
  Item: ContextMenuItem,
  Separator: ContextMenuSeparator,
  Label: ContextMenuLabel,
  Portal: ContextMenuPortal,
  Sub: ContextMenuSub,
  SubTrigger: ContextMenuSubTrigger,
  SubContent: ContextMenuSubContent,
} = createMenuParts(
  Primitive,
  "swell:origin-[var(--radix-context-menu-content-transform-origin)]",
);
