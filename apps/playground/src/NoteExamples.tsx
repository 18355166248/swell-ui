import { useRef, useState } from "react";
import { ArrowUp, FileText, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Badge,
  Button,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverClose,
  RadioGroup,
  RadioGroupItem,
  ScrollArea,
  Separator,
  Textarea,
  type Surface,
} from "@swell/ui";
import { Landscape } from "./Artwork.js";

export function NotePopover() {
  const [surface, setSurface] = useState<Surface>("glass");
  return (
    <div className="scenery">
      <Landscape />
      <div className="note-surfaces">
        <div className="sample-actions">
          {(["default", "frosted", "glass"] as const).map((value, index) => (
            <Button
              key={value}
              size="xs"
              aria-pressed={value === surface}
              variant={value === surface ? "primary" : "clean"}
              onClick={() => setSurface(value)}
            >
              {["默认", "磨砂", "玻璃"][index]}
            </Button>
          ))}
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="clean">
              <FileText />
              湖畔手记
            </Button>
          </PopoverTrigger>
          <PopoverContent
            aria-label="笔记详情"
            surface={surface}
            className="note-details"
            sideOffset={8}
          >
            <div className="row">
              <strong>湖畔手记</strong>
              <Badge variant="glass" size="sm">
                已同步
              </Badge>
            </div>
            <Separator />
            傍晚六点，橘色的云像一座漂浮的岛。
            <div className="row">
              <small>旅行随笔 · 128 字</small>
              <PopoverClose asChild>
                <Button size="xs">完成</Button>
              </PopoverClose>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}

export function NoteFields() {
  const [status, setStatus] = useState<"idle" | "error" | "saved">("idle");
  return (
    <form
      className="sample-stack"
      onChange={() => setStatus("idle")}
      onSubmit={(event) => {
        event.preventDefault();
        setStatus(
          String(new FormData(event.currentTarget).get("abstract")).trim()
            ? "saved"
            : "error",
        );
      }}
    >
      <Textarea
        size="sm"
        name="abstract"
        aria-label="摘要"
        defaultValue="整理本周的阅读摘录。"
        error={status === "error"}
      />
      <RadioGroup
        orientation="horizontal"
        name="visibility"
        aria-label="笔记可见范围"
        defaultValue="private"
      >
        <label className="row">
          <RadioGroupItem value="private" />
          仅自己
        </label>
        <label className="row">
          <RadioGroupItem value="team" />
          团队可见
        </label>
      </RadioGroup>
      <div className="row">
        <span
          role="status"
          className={status === "error" ? "invalid" : undefined}
        >
          {status === "error"
            ? "请填写摘要"
            : status === "saved"
              ? "已保存"
              : "笔记摘要"}
        </span>
        <Button type="submit" size="xs">
          保存
        </Button>
      </div>
    </form>
  );
}

export function NoteHistory() {
  const viewport = useRef<HTMLDivElement>(null);
  return (
    <div className="sample-stack">
      <div className="row">
        <strong>版本记录</strong>
        <Button
          size="icon-xs"
          variant="ghost"
          aria-label="回到最新记录"
          onClick={() => {
            if (viewport.current) viewport.current.scrollTop = 0;
          }}
        >
          <ArrowUp />
        </Button>
      </div>
      <ScrollArea viewportRef={viewport} className="note-history" type="always">
        {[
          "刚刚",
          "10 分钟前",
          "1 小时前",
          "昨天",
          "前天",
          "上周三",
          "上周一",
        ].map((time, index) => (
          <div key={time}>
            {index > 0 && <Separator />}
            <div className="row">
              <span>{time}</span>
              <Badge
                size="sm"
                variant={
                  index === 0 ? "default" : index % 2 ? "secondary" : "outline"
                }
              >
                {index === 0 ? "当前版本" : index % 2 ? "自动保存" : "手动保存"}
              </Badge>
            </div>
          </div>
        ))}
      </ScrollArea>
    </div>
  );
}

export function NoteAlert() {
  const [removed, setRemoved] = useState(false);
  if (removed)
    return (
      <div className="row">
        <Badge variant="destructive">已移入废纸篓</Badge>
        <Button size="sm" variant="outline" onClick={() => setRemoved(false)}>
          撤销
        </Button>
      </div>
    );
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline">
          <Trash2 />
          删除笔记
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent surface="glass">
        <AlertDialogHeader>
          <AlertDialogTitle>将《湖畔手记》移入废纸篓？</AlertDialogTitle>
          <AlertDialogDescription>
            这篇笔记会从列表中移除，你仍可撤销此操作。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>取消</AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button variant="destructive" onClick={() => setRemoved(true)}>
              移入废纸篓
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
