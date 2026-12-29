import { createRoot } from "react-dom/client";
import { useState } from "react";
import { flushSync } from "react-dom";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverClose,
  Button,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SwellMotionProvider,
} from "@swell/ui";
import "@swell/ui/styles.css";

const options = [
  { value: "a", label: "浅色" },
  { value: "b", label: "深色" },
];
function Activation() {
  const [events, setEvents] = useState<string[]>([]);
  const log = (event: string) => setEvents((prev) => [...prev, event]);
  const menu = (open: boolean) => log(open ? "open" : "close");
  const select = { defaultValue: "a", onOpenChange: menu, onValueChange: log };
  return (
    <SwellMotionProvider>
      {["native", "button", "link"].map((id) => (
        <DropdownMenu key={id} onOpenChange={menu}>
          <DropdownMenuTrigger asChild>
            {id === "native" ? (
              <button id={id}>原生</button>
            ) : id === "button" ? (
              <Button id={id}>按钮</Button>
            ) : (
              <Button asChild onTap={() => log("tap")}>
                <a id={id} href="#link">
                  链接
                </a>
              </Button>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>归档</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ))}
      {(["disabled", "loading"] as const).map((id) => (
        <ContextMenu key={id} onOpenChange={menu}>
          <DropdownMenu onOpenChange={menu}>
            <ContextMenuTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button
                  asChild
                  disabled={id === "disabled"}
                  loading={id === "loading"}
                  onTap={() => log("tap")}
                >
                  <a
                    id={id}
                    href="#blocked"
                    tabIndex={0}
                    onClick={() => log("click")}
                  >
                    {id}
                  </a>
                </Button>
              </DropdownMenuTrigger>
            </ContextMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>下拉选项</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <ContextMenuContent>
            <ContextMenuItem>右键选项</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      ))}
      <Button asChild disabled onTap={() => log("tap")}>
        <a id="tap" href="#blocked">
          禁用手势
        </a>
      </Button>
      <Select {...select} id="flat" aria-label="扁平" options={options} />
      <Select {...select}>
        <SelectTrigger id="composed" aria-label="组合">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p>
        事件记录 <output>{events.join(",")}</output>
      </p>
    </SwellMotionProvider>
  );
}
function FocusCase({ kind }: { kind: string }) {
  const [open, setOpen] = useState(false);
  const [inactive, setInactive] = useState(false);
  function leave() {
    // 模拟路由提交后立刻将焦点移到新页面，保留旧触发器。
    flushSync(() => {
      setInactive(true);
      setOpen(false);
    });
    document.getElementById("next")!.focus();
  }
  return (
    <SwellMotionProvider>
      {kind === "alert" ? (
        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogTrigger id="trigger">打开</AlertDialogTrigger>
          <AlertDialogContent disableExitAnimation={inactive}>
            <AlertDialogTitle>删除</AlertDialogTitle>
            <AlertDialogDescription>是否继续？</AlertDialogDescription>
            <AlertDialogAction>确认</AlertDialogAction>
            <AlertDialogCancel id="target">取消</AlertDialogCancel>
            <button onClick={leave}>切换路由</button>
          </AlertDialogContent>
        </AlertDialog>
      ) : (
        <Popover modal={kind === "modal"} open={open} onOpenChange={setOpen}>
          <PopoverTrigger id="trigger">打开</PopoverTrigger>
          <PopoverContent aria-label="笔记" disableExitAnimation={inactive}>
            <button disabled>不可用</button>
            <PopoverClose id="target">关闭</PopoverClose>
            <button onClick={leave}>切换路由</button>
          </PopoverContent>
        </Popover>
      )}
      <button id="next">新路由</button>
    </SwellMotionProvider>
  );
}
const focus = new URLSearchParams(location.search).get("focus");
createRoot(document.getElementById("root")!).render(
  focus ? <FocusCase kind={focus} /> : <Activation />,
);
