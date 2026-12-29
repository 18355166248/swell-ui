import * as Primitive from "@radix-ui/react-dropdown-menu";
import { isValidElement, useRef, type ComponentProps } from "react";
import { createMenuParts } from "./Menu.js";

export function DropdownMenuTrigger({
  onKeyDownCapture,
  onPointerDown,
  ...props
}: ComponentProps<typeof Primitive.Trigger>) {
  const enter = useRef<KeyboardEvent | null>(null);
  // ArrowDown 由 Radix 处理。同步插槽的禁用状态，允许导航键继续冒泡而不展开菜单。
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
      onPointerDown={(event) => {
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
} = createMenuParts(Primitive);
