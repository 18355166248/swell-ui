import { useRef, useLayoutEffect, useState } from "react";
import {
  CalendarDays,
  Circle,
  CircleCheck,
  CircleDashed,
  Layers,
  Plus,
  X,
} from "lucide-react";
import {
  Button,
  Card,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Input,
  Progress,
  Select,
  useToast,
} from "@swell/ui";

import { useSite } from "./Controls.js";
import { useSession } from "./navigation.js";

const stages = [
  { value: "todo", label: "待处理", Icon: CircleDashed },
  { value: "doing", label: "进行中", Icon: Circle },
  { value: "done", label: "已完成", Icon: CircleCheck },
];
const initial = [
  {
    title: "补齐窄屏下的空状态",
    area: "设计",
    person: "林",
    date: "9 月 18 日",
    status: "todo",
  },
  {
    title: "整理内测反馈与复现路径",
    area: "研究",
    person: "周",
    date: "9 月 19 日",
    status: "todo",
  },
  {
    title: "调整笔记切换的过渡动效",
    area: "交互",
    person: "余",
    date: "9 月 16 日",
    status: "doing",
  },
  {
    title: "校准暗色主题对比度",
    area: "设计",
    person: "林",
    date: "9 月 17 日",
    status: "doing",
  },
  {
    title: "实现全文搜索与高亮",
    area: "开发",
    person: "陈",
    date: "9 月 12 日",
    status: "done",
  },
  {
    title: "完成编辑器键盘走查",
    area: "交互",
    person: "余",
    date: "9 月 14 日",
    status: "done",
  },
];

export function Board() {
  const { material } = useSite();
  const [tasks, setTasks] = useSession("tasks", initial);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const { toast } = useToast();
  const moved = useRef<number | null>(null);
  useLayoutEffect(() => {
    // 任务跨列后原选择器已卸载，键盘应能接着操作新位置上的同一任务。
    if (moved.current === null) return;
    document
      .getElementById("task-" + moved.current)
      ?.focus({ preventScroll: true });
    moved.current = null;
  }, [tasks]);
  const done = tasks.filter((task) => task.status === "done").length;
  return (
    <div className="project-board">
      <div className="site-row board-head">
        <Layers size={22} />
        <h2>
          Swell Note <span>/</span> 秋季迭代
        </h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" material={material}>
              <Plus />
              新建任务
            </Button>
          </DialogTrigger>
          <DialogContent>
            <div className="site-row">
              <DialogTitle>新建任务</DialogTitle>
              <DialogClose asChild>
                <Button aria-label="关闭" variant="ghost" size="icon">
                  <X />
                </Button>
              </DialogClose>
            </div>
            <DialogDescription>
              添加到「待处理」，本次预览有效。
            </DialogDescription>
            <form
              className="site-row board-form"
              onSubmit={(event) => {
                event.preventDefault();
                if (!title.trim()) return;
                setTasks([
                  ...tasks,
                  {
                    title: title.trim(),
                    person: "林",
                    area: "设计",
                    date: "未排期",
                    status: "todo",
                  },
                ]);
                setOpen(false);
                setTitle("");
                toast({ message: "已添加到待处理", variant: "success" });
              }}
            >
              <Input
                aria-label="任务标题"
                placeholder="任务标题"
                value={title}
                maxLength={48}
                onChange={(event) => setTitle(event.target.value)}
              />
              <Button
                material={material}
                type="submit"
                disabled={!title.trim()}
              >
                添加
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="board-progress">
        迭代进度{" "}
        <Progress aria-label="迭代进度" value={(100 * done) / tasks.length} />
        <span>
          {done} / {tasks.length}
        </span>
      </div>
      <div className="board-grid">
        {stages.map(({ value, label, Icon }) => {
          const column = tasks
            .map((task, index) => ({ ...task, index }))
            .filter((task) => task.status === value);
          return (
            <section key={value} data-status={value}>
              <h3>
                <Icon size={16} />
                {label}
                <span>{column.length}</span>
              </h3>
              {column.map(({ index, title, area, date, person }) => (
                <Card key={index} className="board-card">
                  <div className="site-row">
                    <span data-area={area}>{area}</span>
                    <small>SN-{108 + index}</small>
                  </div>
                  <h4>{title}</h4>
                  <div className="site-row">
                    <CalendarDays size={14} />
                    {date}
                    <Select
                      id={"task-" + index}
                      aria-label={title + "的状态"}
                      options={stages}
                      value={value}
                      onValueChange={(status) => {
                        moved.current = index;
                        setTasks(
                          tasks.map((task, i) =>
                            i === index ? { ...task, status } : task,
                          ),
                        );
                        toast({
                          message:
                            "已移至" +
                            stages.find((stage) => stage.value === status)
                              ?.label,
                          variant: "success",
                        });
                      }}
                    />
                    <b>{person}</b>
                  </div>
                </Card>
              ))}
              {!column.length && <p>暂无任务</p>}
            </section>
          );
        })}
      </div>
    </div>
  );
}
