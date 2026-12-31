import type * as Dropdown from "@radix-ui/react-dropdown-menu";
import { ChevronRight } from "lucide-react";
import { motion, useIsPresent } from "motion/react";
import {
  createContext,
  useContext,
  useState,
  type ComponentProps,
  type SyntheticEvent,
} from "react";
import {
  LayerPresence,
  useLayerMotion,
  useLayerCloseAutoFocus,
  surfaceClass,
  type LayerProps,
  type Surface,
} from "./Layer.js";
import { cn } from "../utils/cn.js";
import { blockActivation, exitInteraction } from "../utils/exitInteraction.js";

// 多层 asChild 的直接子组件未必有禁用属性，触发时以最终 DOM 节点为准。
export function blockDisabledMenuTrigger(event: SyntheticEvent<HTMLElement>) {
  const target = event.currentTarget;
  if (
    target.getAttribute("aria-disabled") === "true" ||
    ("disabled" in target && target.disabled === true)
  ) {
    blockActivation(event);
    return true;
  }
  return false;
}

type MenuPrimitives = Pick<
  typeof Dropdown,
  | "Root"
  | "Sub"
  | "Portal"
  | "Content"
  | "SubContent"
  | "Item"
  | "SubTrigger"
  | "Label"
  | "Separator"
>;
export type ContentProps = Omit<
  ComponentProps<typeof Dropdown.Content>,
  "asChild" | "forceMount"
> &
  LayerProps;
export type SubContentProps = Omit<
  ComponentProps<typeof Dropdown.SubContent>,
  "asChild" | "forceMount"
> &
  LayerProps;
export type ItemProps = ComponentProps<typeof Dropdown.Item> & {
  variant?: "default" | "destructive";
  inset?: boolean;
};
const itemClass =
  "swell:flex swell:min-w-0 swell:wrap-anywhere swell:cursor-default swell:items-center swell:gap-2 swell:rounded-md swell:px-2.5 swell:py-2 swell:text-sm swell:select-none swell:outline-none swell:data-highlighted:bg-sw-soft swell:data-highlighted:focus-visible:outline-solid swell:data-highlighted:focus-visible:outline-2 swell:data-highlighted:focus-visible:-outline-offset-2 swell:data-highlighted:focus-visible:outline-sw-accent swell:data-disabled:pointer-events-none swell:data-disabled:opacity-45 swell:[&_svg]:size-4 swell:[&_svg]:shrink-0";

// 两种菜单共用 Radix Menu 的交互协议，各自保留独立的开关和 Portal 上下文。
export function createMenuParts(
  Primitive: MenuPrimitives,
  originClass: string,
) {
  const Open = createContext(false);
  const InPortal = createContext(false);

  function Menu({
    open,
    defaultOpen = false,
    onOpenChange,
    children,
    ...props
  }: Dropdown.DropdownMenuProps) {
    const [internal, setInternal] = useState(defaultOpen);
    const visible = open ?? internal;
    return (
      <Primitive.Root
        {...props}
        open={visible}
        onOpenChange={(next) => {
          if (open === undefined) setInternal(next);
          onOpenChange?.(next);
        }}
      >
        <Open.Provider value={visible}>
          <InPortal.Provider value={false}>{children}</InPortal.Provider>
        </Open.Provider>
      </Primitive.Root>
    );
  }

  function Sub({
    open,
    defaultOpen = false,
    onOpenChange,
    children,
  }: Dropdown.DropdownMenuSubProps) {
    const [internal, setInternal] = useState(defaultOpen);
    // 子菜单常挂在另一棵 DOM 树，父层关闭时须同步隔离，即使子层仍受控打开。
    const visible = useContext(Open) && (open ?? internal);
    return (
      <Primitive.Sub
        open={visible}
        onOpenChange={(next) => {
          if (open === undefined) setInternal(next);
          onOpenChange?.(next);
        }}
      >
        <Open.Provider value={visible}>
          <InPortal.Provider value={false}>{children}</InPortal.Provider>
        </Open.Provider>
      </Primitive.Sub>
    );
  }

  function Portal({ children, ...props }: Dropdown.DropdownMenuPortalProps) {
    return (
      <InPortal.Provider value>
        <Primitive.Portal {...props} forceMount>
          {children}
        </Primitive.Portal>
      </InPortal.Provider>
    );
  }

  function Panel(
    panelProps: { surface: Surface; disableExitAnimation?: boolean } & (
      | { sub?: false; content: ContentProps }
      | { sub: true; content: SubContentProps }
    ),
  ) {
    const {
      surface,
      content: { children, className, style },
    } = panelProps;
    const present = useIsPresent();
    const layerMotion = useLayerMotion(panelProps.disableExitAnimation);
    const portaled = useContext(InPortal);
    const shared = {
      "data-surface": surface,
      forceMount: true as const,
      asChild: true,
      ...(!present && exitInteraction),
      style: present ? style : { ...style, pointerEvents: "none" as const },
      className: cn(
        "sw-box sw-floating sw-menu swell:z-50 swell:max-h-[var(--radix-popper-available-height)] swell:min-w-[min(10rem,var(--sw-menu-width))] swell:max-w-[var(--sw-menu-width)] swell:wrap-anywhere swell:overflow-y-auto swell:rounded-sw-control swell:border swell:border-sw-line swell:bg-sw-surface swell:p-1 swell:text-sw-ink swell:shadow-sw-raised swell:outline-none",
        panelProps.sub && "sw-submenu swell:relative",
        originClass,
        surfaceClass(surface),
        className,
        !present && "swell:pointer-events-none",
      ),
      children: <motion.div {...layerMotion}>{children}</motion.div>,
    };
    const panel = panelProps.sub ? (
      <Primitive.SubContent
        collisionPadding={8}
        {...panelProps.content}
        {...shared}
      />
    ) : (
      <Primitive.Content
        align="start"
        sideOffset={4}
        collisionPadding={8}
        {...panelProps.content}
        {...shared}
      />
    );
    // 显式 Portal 应沿用调用方的容器，默认则移出父菜单的滚动裁切区。
    return portaled ? panel : <Portal>{panel}</Portal>;
  }

  function Content({
    disableExitAnimation,
    surface = "default",
    ...props
  }: ContentProps) {
    const open = useContext(Open);
    const closeAutoFocus = useLayerCloseAutoFocus(
      open,
      disableExitAnimation,
      props.onCloseAutoFocus,
    );
    return (
      <LayerPresence open={open} disableExitAnimation={disableExitAnimation}>
        <Panel
          disableExitAnimation={disableExitAnimation}
          surface={surface}
          content={{ ...props, onCloseAutoFocus: closeAutoFocus }}
        />
      </LayerPresence>
    );
  }

  function SubContent({
    disableExitAnimation,
    surface = "default",
    ...props
  }: SubContentProps) {
    const open = useContext(Open);
    return (
      <LayerPresence open={open} disableExitAnimation={disableExitAnimation}>
        <Panel
          disableExitAnimation={disableExitAnimation}
          surface={surface}
          content={props}
          sub
        />
      </LayerPresence>
    );
  }

  function Item({
    variant = "default",
    inset,
    className,
    ...props
  }: ItemProps) {
    return (
      <Primitive.Item
        {...props}
        data-variant={variant}
        data-inset={inset}
        className={cn(
          itemClass,
          inset && "swell:pl-8",
          variant === "destructive" &&
            "swell:text-[color:var(--sw-danger-text)] swell:data-highlighted:bg-sw-danger/10",
          className,
        )}
      />
    );
  }

  function SubTrigger({
    inset,
    className,
    children,
    ...props
  }: ComponentProps<typeof Dropdown.SubTrigger> & { inset?: boolean }) {
    return (
      <Primitive.SubTrigger
        {...props}
        data-inset={inset}
        className={cn(
          itemClass,
          "swell:data-[state=open]:bg-sw-soft",
          inset && "swell:pl-8",
          className,
        )}
      >
        {props.asChild ? (
          children
        ) : (
          <>
            {children}
            <ChevronRight
              aria-hidden="true"
              className="swell:ml-auto swell:rtl:rotate-180"
            />
          </>
        )}
      </Primitive.SubTrigger>
    );
  }

  function Label({
    inset,
    className,
    ...props
  }: ComponentProps<typeof Dropdown.Label> & { inset?: boolean }) {
    return (
      <Primitive.Label
        {...props}
        className={cn(
          "swell:px-2.5 swell:py-1.5 swell:text-xs swell:font-medium swell:text-sw-muted",
          inset && "swell:pl-8",
          className,
        )}
      />
    );
  }

  function Separator({
    className,
    ...props
  }: ComponentProps<typeof Dropdown.Separator>) {
    return (
      <Primitive.Separator
        {...props}
        className={cn("swell:my-1 swell:h-px swell:bg-sw-line", className)}
      />
    );
  }

  return {
    Menu,
    Sub,
    Portal,
    Content,
    SubContent,
    Item,
    SubTrigger,
    Label,
    Separator,
  };
}
