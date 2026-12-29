import { useEffect } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Boxes,
  Columns3,
  Maximize,
  Minimize,
  X,
} from "lucide-react";
import {
  AnimatedTabs,
  Button,
  Card,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  ToastProvider,
  Toaster,
} from "@swell/ui";
import { useSite } from "./Controls.js";
import { Notebook } from "./Notebook.js";
import { Board } from "./Board.js";
import type { Navigate } from "./routes.js";

const scenes = [
  {
    value: "notes",
    label: (
      <>
        <BookOpen size={16} />
        笔记工作台
      </>
    ),
  },
  {
    value: "board",
    label: (
      <>
        <Columns3 size={16} />
        项目看板
      </>
    ),
  },
] as const;

const components = {
  notes: {
    Input: "搜索笔记",
    Button: "收藏与分享",
    Dialog: "分享笔记",
    CopyButton: "复制链接",
    Toast: "收藏反馈",
    AnimatedTabs: "切换场景",
  },
  board: {
    Card: "任务卡片",
    Select: "更新状态",
    Progress: "完成进度",
    Button: "新建任务",
    Input: "任务标题",
    Dialog: "添加任务",
    Toast: "变更提示",
    AnimatedTabs: "切换场景",
  },
};

function ComponentLinks({ board }: { board: boolean }) {
  const items = Object.entries(components[board ? "board" : "notes"]);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className="site-components"
          size="sm"
          aria-label="查看所用组件"
        >
          <Boxes />
          <span>所用组件</span>
          <b>{items.length}</b>
        </Button>
      </DialogTrigger>
      <DialogContent className="site-dialog">
        <div className="site-row">
          <DialogTitle>
            {board ? "项目看板" : "笔记工作台"} · 所用组件
          </DialogTitle>
          <DialogClose asChild>
            <Button variant="ghost" size="icon" aria-label="关闭">
              <X />
            </Button>
          </DialogClose>
        </div>
        <DialogDescription>
          选择组件，前往组件库查看交互示例。
        </DialogDescription>
        {items.map(([name, use]) => (
          <DialogClose asChild key={name}>
            <a href={`#component-${name}`} className="site-component-link">
              {name}
              <span>{use}</span>
              <ArrowUpRight size={16} />
            </a>
          </DialogClose>
        ))}
      </DialogContent>
    </Dialog>
  );
}

export function SitePreview({
  route,
  lastNote,
  navigate,
  expanded,
  setExpanded,
}: {
  route: string;
  lastNote: string;
  navigate: Navigate;
  expanded: boolean;
  setExpanded: (expanded: boolean) => void;
}) {
  const { material } = useSite();
  const board = route === "board";
  const label = expanded ? "退出放大" : "放大预览";
  useEffect(() => {
    if (!expanded) return;
    function escape(event: KeyboardEvent) {
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !document.querySelector('[role="dialog"], [role="listbox"]')
      )
        setExpanded(false);
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [expanded, setExpanded]);
  return (
    <section className="site-demo" aria-label="组合预览">
      <div className="site-line site-tools">
        {/* 放大时工具栏跨屏移动，重新定位指示器，避免它飞过主图。 */}
        <AnimatedTabs
          key={expanded ? "expanded" : "inline"}
          aria-label="切换场景"
          items={scenes}
          value={board ? "board" : "notes"}
          onValueChange={(value) => {
            if (value !== (board ? "board" : "notes"))
              navigate(value === "board" ? "#site/board" : lastNote);
          }}
        />
        <ComponentLinks key={route} board={board} />
        <Button
          size="icon"
          variant="ghost"
          material={material}
          aria-label={label}
          title={label}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <Minimize /> : <Maximize />}
        </Button>
      </div>
      <Card className="site-window">
        <ToastProvider key={board ? "board" : "notes"}>
          <div>
            {board ? <Board /> : <Notebook route={route} navigate={navigate} />}
          </div>
          <Toaster className="site-notices" />
        </ToastProvider>
      </Card>
    </section>
  );
}
