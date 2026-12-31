// 只进入本地回归构建，使用真实包入口与预编译样式。
import { createRoot } from "react-dom/client";
import { useState } from "react";
import * as UI from "@swell/ui";

const long = "W".repeat(90);
const tabs = Array.from({ length: 8 }, (_, i) => ({
  value: String(i),
  label: "分段选项 " + (i + 1),
}));

function Fixture() {
  const [value, setValue] = useState("0");
  return (
    <UI.SwellMotionProvider reducedMotion="always">
      <UI.AnimatedTabs
        aria-label="分段"
        items={tabs}
        value={value}
        onValueChange={setValue}
      />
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
    </UI.SwellMotionProvider>
  );
}

createRoot(document.getElementById("root")!).render(<Fixture />);
