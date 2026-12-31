import { PanelLeft } from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "../../utils/cn.js";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "../Drawer.js";
import type { Surface } from "../Layer.js";

const query = "(width < 768px)";
function subscribe(notify: () => void) {
  const media = window.matchMedia?.(query);
  media?.addEventListener("change", notify);
  return () => media?.removeEventListener("change", notify);
}
const Context = createContext<{
  id: string;
  mobile: boolean;
  expanded: boolean;
  toggle: () => void;
  close: () => void;
} | null>(null);

export type SidebarProviderProps = {
  children: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};
export function SidebarProvider({
  children,
  defaultOpen = true,
  open,
  onOpenChange,
}: SidebarProviderProps) {
  const id = useId();
  const mobile = useSyncExternalStore(
    subscribe,
    () => window.matchMedia?.(query).matches ?? false,
    () => false,
  );
  // 抽屉独立记录开关，跨断点时保留桌面折叠偏好。
  const [drawer, setDrawer] = useState(false);
  const [internal, setInternal] = useState(defaultOpen);
  const expanded = mobile ? drawer : (open ?? internal);
  useEffect(() => {
    if (!mobile) setDrawer(false);
  }, [mobile]);
  function toggle() {
    if (open === undefined) setInternal(!expanded);
    onOpenChange?.(!expanded);
  }
  return (
    <Context.Provider
      value={{ id, mobile, expanded, toggle, close: () => setDrawer(false) }}
    >
      <Drawer open={mobile && drawer} onOpenChange={setDrawer}>
        {children}
      </Drawer>
    </Context.Provider>
  );
}
export type SidebarProps = ComponentProps<"aside"> & { surface?: Surface };
export function Sidebar({
  className,
  children,
  surface,
  ...props
}: SidebarProps) {
  const { id, mobile, expanded } = useContext(Context)!;
  const sidebar = (
    <aside
      {...props}
      id={id}
      data-collapsed={!mobile && !expanded}
      className={cn(
        "sw-box swell:flex swell:shrink-0 swell:flex-col swell:gap-4 swell:overflow-hidden swell:bg-sw-surface swell:p-3 swell:text-sw-ink",
        mobile
          ? "swell:h-full swell:w-full"
          : expanded
            ? "swell:w-56"
            : "swell:w-16",
        className,
      )}
    >
      {children}
    </aside>
  );
  if (!mobile) return sidebar;
  return (
    <DrawerContent
      side="left"
      surface={surface}
      aria-describedby={undefined}
      showCloseButton
      className="swell:w-[min(18rem,85vw)] swell:p-0"
    >
      <DrawerTitle className="swell:sr-only">
        {props["aria-label"] ?? "侧边导航"}
      </DrawerTitle>
      {sidebar}
    </DrawerContent>
  );
}
export function SidebarTrigger({
  children,
  className,
  onClick,
  ...props
}: ComponentProps<"button">) {
  const { id, mobile, expanded, toggle } = useContext(Context)!;
  const button = (
    <button
      type="button"
      aria-label={expanded ? "收起侧边栏" : "展开侧边栏"}
      {...props}
      aria-controls={id}
      aria-expanded={expanded}
      className={cn(
        "sw-control swell:inline-grid swell:size-10 swell:shrink-0 swell:place-items-center swell:rounded-sw-control swell:hover:bg-sw-soft swell:pointer-coarse:size-11",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !mobile) toggle();
      }}
    >
      {children ?? <PanelLeft size={18} aria-hidden />}
    </button>
  );
  return mobile ? <DrawerTrigger asChild>{button}</DrawerTrigger> : button;
}
export function SidebarHeader({ className, ...props }: ComponentProps<"div">) {
  const { mobile, expanded } = useContext(Context)!;
  return (
    <div
      hidden={!mobile && !expanded}
      {...props}
      className={cn("swell:px-2 swell:py-3 swell:font-semibold", className)}
    />
  );
}
export function SidebarFooter({ className, ...props }: ComponentProps<"div">) {
  const { mobile, expanded } = useContext(Context)!;
  return (
    <div
      hidden={!mobile && !expanded}
      {...props}
      className={cn(
        "swell:px-2 swell:py-3 swell:text-xs swell:text-sw-muted",
        className,
      )}
    />
  );
}
export function SidebarContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn(
        "swell:min-h-0 swell:flex-1 swell:overflow-y-auto",
        className,
      )}
    />
  );
}
export function SidebarGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      role="group"
      {...props}
      className={cn("swell:grid swell:gap-1", className)}
    />
  );
}
export type SidebarItemProps = ComponentProps<"button"> & {
  icon?: ReactNode;
  active?: boolean;
};
export function SidebarItem({
  children,
  icon,
  active,
  className,
  onClick,
  ...props
}: SidebarItemProps) {
  const { mobile, expanded, close } = useContext(Context)!;
  const collapsed = !mobile && !expanded;
  return (
    <button
      type="button"
      aria-current={active ? "page" : undefined}
      title={collapsed && typeof children === "string" ? children : undefined}
      {...props}
      className={cn(
        "sw-control swell:flex swell:min-h-10 swell:items-center swell:gap-2 swell:rounded-sw-control swell:px-3 swell:text-left swell:text-sm swell:text-sw-muted swell:hover:bg-sw-soft swell:aria-[current=page]:bg-sw-accent/10 swell:aria-[current=page]:text-sw-accent swell:pointer-coarse:min-h-11",
        collapsed && "swell:justify-center swell:px-0",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (mobile && !event.defaultPrevented) close();
      }}
    >
      {icon}
      <span className={collapsed && icon ? "swell:sr-only" : "swell:truncate"}>
        {children}
      </span>
    </button>
  );
}
