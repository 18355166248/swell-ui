// 只进入本地回归构建，使用真实包入口与预编译样式。
import { createRoot } from "react-dom/client";
import { useState } from "react";
import * as UI from "@swell/ui";

const long = "W".repeat(90);
const tabs = Array.from({ length: 6 }, (_, i) => ({
  value: String(i),
  label: "分段选项 " + (i + 1),
}));

function Fixture() {
  const [value, setValue] = useState("0");
  const [items, setItems] = useState(tabs);
  return (
    <UI.SwellMotionProvider reducedMotion="always">
      <UI.AnimatedTabs
        aria-label="分段"
        items={items}
        value={value}
        onValueChange={setValue}
      />
      <button id="refresh-tabs" onClick={() => setItems([...items])}>
        {items === tabs ? "刷新分段" : "分段已刷新"}
      </button>
      <button onClick={() => setItems([...tabs.slice(1), tabs[0]])}>
        重排分段
      </button>
      <div style={{ textAlign: "center", marginBlock: 24 }}>
        <UI.DropdownMenu>
          <UI.DropdownMenuTrigger>收件箱</UI.DropdownMenuTrigger>
          <UI.DropdownMenuContent>
            <UI.DropdownMenuSub>
              <UI.DropdownMenuSubTrigger>移动到</UI.DropdownMenuSubTrigger>
              <UI.DropdownMenuSubContent>
                <UI.DropdownMenuItem>项目</UI.DropdownMenuItem>
                <UI.DropdownMenuItem>归档</UI.DropdownMenuItem>
                <UI.DropdownMenuItem>{long}</UI.DropdownMenuItem>
              </UI.DropdownMenuSubContent>
            </UI.DropdownMenuSub>
          </UI.DropdownMenuContent>
        </UI.DropdownMenu>
        <UI.ContextMenu>
          <UI.ContextMenuTrigger id="context">快捷操作</UI.ContextMenuTrigger>
          <UI.ContextMenuContent>
            <UI.ContextMenuSub>
              <UI.ContextMenuSubTrigger>移动到</UI.ContextMenuSubTrigger>
              <UI.ContextMenuSubContent>
                <UI.ContextMenuItem>项目</UI.ContextMenuItem>
                <UI.ContextMenuItem>归档</UI.ContextMenuItem>
              </UI.ContextMenuSubContent>
            </UI.ContextMenuSub>
            <UI.ContextMenuItem>{long}</UI.ContextMenuItem>
          </UI.ContextMenuContent>
        </UI.ContextMenu>
      </div>
      <UI.Select
        aria-label="长选项"
        defaultValue="long"
        options={[{ label: long, value: "long" }]}
      />
      <UI.Dialog>
        <UI.DialogTrigger>弹窗</UI.DialogTrigger>
        <UI.DialogContent showCloseButton>
          <UI.DialogHeader>
            <UI.DialogTitle>{long}</UI.DialogTitle>
            <UI.DialogDescription>{long}</UI.DialogDescription>
          </UI.DialogHeader>
        </UI.DialogContent>
      </UI.Dialog>
      <UI.Popover>
        <UI.PopoverTrigger>浮层</UI.PopoverTrigger>
        <UI.PopoverContent>{long}</UI.PopoverContent>
      </UI.Popover>
      <UI.TooltipProvider delayDuration={0}>
        <UI.Tooltip>
          <UI.TooltipTrigger>说明</UI.TooltipTrigger>
          <UI.TooltipContent showArrow>{long.repeat(25)}</UI.TooltipContent>
        </UI.Tooltip>
      </UI.TooltipProvider>
      <UI.Command>
        <UI.CommandInput />
        <UI.CommandList />
      </UI.Command>
      {["light", "dark"].map((theme) => (
        <div
          key={theme}
          data-theme={theme}
          style={{
            display: "flex",
            gap: 16,
            padding: 12,
            background: "var(--sw-surface)",
          }}
        >
          <UI.CopyButton variant="primary" text="主按钮" resetDelayMs={60000} />
          <UI.CopyButton
            variant="raised"
            text="立体按钮"
            resetDelayMs={60000}
          />
          <UI.ScrollArea type="always" style={{ width: 100, height: 64 }}>
            <div style={{ height: 180 }} />
          </UI.ScrollArea>
        </div>
      ))}
    </UI.SwellMotionProvider>
  );
}

createRoot(document.getElementById("root")!).render(<Fixture />);
