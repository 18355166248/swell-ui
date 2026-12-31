import * as Primitive from "@radix-ui/react-dropdown-menu";
import { isValidElement, useRef, type ComponentProps } from "react";
import { blockDisabledMenuTrigger, createMenuParts } from "./Menu.js";

export function DropdownMenuTrigger({
  onKeyDown,
  onKeyDownCapture,
  onPointerDown,
  ...props
}: ComponentProps<typeof Primitive.Trigger>) {
  const enter = useRef<KeyboardEvent | null>(null);
  // 直接子元素的禁用状态仍同步到 Radix 的 data-disabled。
  const childBlocked =
    props.asChild &&
    isValidElement<{ disabled?: boolean; loading?: boolean }>(props.children) &&
    (props.children.props.disabled || props.children.props.loading === true);
  return (
    <Primitive.Trigger
      {...props}
      disabled={props.disabled || childBlocked}
      onKeyDownCapture={(event) => {
        enter.current = event.key === "Enter" ? event.nativeEvent : null;
        onKeyDownCapture?.(event);
      }}
      onKeyDown={(event) => {
        if (
          ["ArrowDown", "Enter", " ", "Spacebar"].includes(event.key) &&
          blockDisabledMenuTrigger(event)
        )
          return;
        onKeyDown?.(event);
      }}
      onPointerDown={(event) => {
        if (blockDisabledMenuTrigger(event)) return;
        // Motion 在 Enter 的目标阶段同步派发 pointerdown，菜单只交给 Radix 的 keydown 切换。
        // 原生事件派发结束后 eventPhase 自动归零，不影响紧随其后的真实点击。
        if (!event.isTrusted && enter.current?.eventPhase === Event.AT_TARGET) {
          event.preventDefault();
          return;
        }
        onPointerDown?.(event);
      }}
    />
  );
}
export const DropdownMenuGroup = Primitive.Group;
export const {
  Menu: DropdownMenu,
  Content: DropdownMenuContent,
  Item: DropdownMenuItem,
  Separator: DropdownMenuSeparator,
  Label: DropdownMenuLabel,
  Portal: DropdownMenuPortal,
  Sub: DropdownMenuSub,
  SubTrigger: DropdownMenuSubTrigger,
  SubContent: DropdownMenuSubContent,
} = createMenuParts(
  Primitive,
  "swell:origin-[var(--radix-dropdown-menu-content-transform-origin)]",
);
