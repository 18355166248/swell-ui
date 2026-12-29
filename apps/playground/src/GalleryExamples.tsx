import { useState } from "react";
import {
  AtSign,
  ChevronDown,
  FileText,
  Folder,
  Star,
  Trash2,
  Check,
  CircleCheck,
  CircleX,
  Info,
  PanelBottom,
  PanelLeft,
  PanelRight,
  Pause,
  Play,
  RotateCcw,
  TriangleAlert,
  Waves,
  Keyboard,
} from "lucide-react";
import {
  type ButtonMaterial,
  BlurText,
  Checkbox,
  Label,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
  ContextMenuItem,
  ContextMenuSeparator,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectLabel,
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Input,
  Progress,
  RippleButton,
  Select,
  ShinyText,
  Switch,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  useToast,
} from "@swell/ui";

import { useSession } from "./site/navigation.js";

export function InputDemo() {
  const [username, setUsername] = useSession("username", "swell");
  const [error, setError] = useState(false);
  return (
    <div className="sample-stack">
      <Input
        prefix={<AtSign size={16} />}
        aria-label="用户名"
        value={username}
        placeholder="输入用户名"
        clearable
        error={error}
        aria-describedby={error ? "username-error" : undefined}
        onChange={(event) => {
          setUsername(event.target.value);
          setError(false);
        }}
      />
      <div className="row">
        <span id="username-error" className={error ? "invalid" : undefined}>
          {error ? "用户名已被占用" : "公开用户名"}
        </span>
        <Button variant="outline" size="sm" onClick={() => setError(!error)}>
          {error ? "取消报错" : "模拟报错"}
        </Button>
      </div>
    </div>
  );
}

export function SelectDemo() {
  const [value, setValue] = useSession("preset", "spring");
  return (
    <div className="sample-stack">
      <Label htmlFor="preset">动效预设 · 两种写法同步选择</Label>
      <Select
        id="preset"
        value={value}
        onValueChange={setValue}
        options={[
          { value: "spring", label: "弹簧回弹" },
          { value: "ease", label: "柔和缓出" },
          { value: "linear", label: "匀速过渡" },
          { value: "custom", label: "自定义（暂不可用）", disabled: true },
        ]}
      />
      <Select value={value} onValueChange={setValue}>
        <SelectTrigger aria-label="组合式动效预设">
          <SelectValue />
        </SelectTrigger>
        <SelectContent surface="glass">
          <SelectGroup>
            <SelectLabel>物理动效</SelectLabel>
            <SelectItem value="spring">弹簧回弹</SelectItem>
          </SelectGroup>
          <SelectGroup>
            <SelectLabel>时间曲线</SelectLabel>
            <SelectItem value="ease">柔和缓出</SelectItem>
            <SelectItem value="linear">匀速过渡</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

export function ToastDemo() {
  const { toast } = useToast();
  return (
    <div className="toast-samples">
      {(
        [
          ["default", Info, "通知", "正在同步设计稿"],
          ["success", CircleCheck, "成功", "设计稿已同步"],
          ["warning", TriangleAlert, "警告", "网络较慢，同步可能延迟"],
          ["error", CircleX, "错误", "同步失败，请稍后重试"],
        ] as const
      ).map(([variant, Icon, label, message]) => (
        <Button
          size="sm"
          variant="outline"
          key={variant}
          onClick={() => toast({ variant, message })}
        >
          <Icon />
          {label}
        </Button>
      ))}
    </div>
  );
}

export function DrawerDemo() {
  return (
    <div className="sample-actions">
      {(
        [
          ["left", PanelLeft, "左侧"],
          ["right", PanelRight, "右侧"],
          ["bottom", PanelBottom, "底部"],
        ] as const
      ).map(([side, Icon, label]) => (
        <Drawer key={side}>
          <DrawerTrigger asChild>
            <Button size="sm" variant="outline">
              <Icon />
              {label}
            </Button>
          </DrawerTrigger>
          <DrawerContent side={side} surface="frosted">
            <DrawerHeader>
              <DrawerTitle>预览设置</DrawerTitle>
              <DrawerDescription>
                这是从{label}滑入的抽屉，按 Esc 或点击遮罩关闭。
              </DrawerDescription>
            </DrawerHeader>
            <label className="row drawer-setting">
              展示参考线
              <Switch defaultChecked />
            </label>
            <DrawerFooter>
              <DrawerClose asChild>
                <Button>
                  <Check />
                  完成
                </Button>
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  );
}

export function ProgressDemo() {
  const [value, setValue] = useSession("progress", 64);
  const [pending, setPending] = useSession("pending", false);
  return (
    <div className="sample-stack">
      <div className="row">
        <span>{pending ? "正在准备…" : "资源载入 · " + value + "%"}</span>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setPending(!pending)}
        >
          {pending ? "确定进度" : "不定进度"}
        </Button>
      </div>
      <Progress
        value={value}
        indeterminate={pending}
        shimmer={!pending}
        aria-label="资源载入"
      />
      <input
        type="range"
        aria-label="调整载入进度"
        disabled={pending}
        value={value}
        onChange={(event) => setValue(event.currentTarget.valueAsNumber)}
      />
    </div>
  );
}

export function TooltipDemo() {
  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline">
            <Keyboard />
            快捷键
          </Button>
        </TooltipTrigger>
        <TooltipContent surface="frosted" showArrow className="swell:z-[70]">
          按 ⌘ K 打开命令面板
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function BlurDemo() {
  const [play, setPlay] = useState(0);
  return (
    <div className="sample-type">
      <BlurText key={play} by={play % 2 ? "text" : "word"}>
        Make it move.
      </BlurText>
      <Button variant="secondary" size="sm" onClick={() => setPlay(play + 1)}>
        <RotateCcw />
        {play % 2 ? "逐词播放" : "整段播放"}
      </Button>
    </div>
  );
}

export function ShineDemo() {
  const [paused, setPaused] = useState(false);
  return (
    <div className="sample-type">
      <ShinyText paused={paused}>Touch the light.</ShinyText>
      <Button variant="secondary" size="sm" onClick={() => setPaused(!paused)}>
        {paused ? <Play /> : <Pause />}
        {paused ? "继续" : "暂停"}
      </Button>
    </div>
  );
}

export function RippleDemo({ material }: { material?: ButtonMaterial }) {
  return (
    <RippleButton size="lg" material={material}>
      <Waves />
      触发波纹
    </RippleButton>
  );
}

export function ButtonSizesDemo() {
  const [active, setActive] = useState("icon-sm");
  return (
    <div className="sample-type">
      <div className="sample-actions size-actions">
        {(["icon-xs", "icon-sm", "icon-lg"] as const).map((size) => (
          <Button
            key={size}
            size={size}
            variant={active === size ? "default" : "outline"}
            aria-label={size}
            aria-pressed={active === size}
            onClick={() => setActive(size)}
          >
            <Star />
          </Button>
        ))}
      </div>
      <div className="sample-actions">
        <Button
          size="xs"
          variant="secondary"
          onClick={() => setActive("icon-sm")}
        >
          重置 · {active}
        </Button>
        <Button asChild size="xs" variant="link">
          <a href="#root">回到顶部</a>
        </Button>
      </div>
    </div>
  );
}

export function CheckboxDemo() {
  const [notes, setNotes] = useState(true);
  const [files, setFiles] = useState(false);
  return (
    <div className="sample-stack">
      <div className="check-line">
        <Checkbox
          id="all-files"
          checked={notes === files ? notes : "indeterminate"}
          onCheckedChange={(value) => {
            setNotes(value === true);
            setFiles(value === true);
          }}
        />
        <Label htmlFor="all-files">全部同步</Label>
      </div>
      <div className="sample-actions">
        <Label>
          <Checkbox
            checked={notes}
            onCheckedChange={(value) => setNotes(value === true)}
          />
          笔记
        </Label>
        <Label>
          <Checkbox
            checked={files}
            onCheckedChange={(value) => setFiles(value === true)}
          />
          附件
        </Label>
      </div>
    </div>
  );
}

export function DropdownDemo() {
  const [location, setLocation] = useState("收件箱");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          <Folder />
          {location}
          <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent surface="glass">
        <DropdownMenuLabel>笔记操作</DropdownMenuLabel>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Folder />
            移动到
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent surface="glass">
            {["收件箱", "项目", "归档"].map((name) => (
              <DropdownMenuItem
                key={name}
                disabled={name === location}
                onSelect={() => setLocation(name)}
              >
                {name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onSelect={() => setLocation("回收站")}
        >
          <Trash2 />
          移到回收站
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ContextDemo() {
  const [starred, setStarred] = useState(false);
  const [archived, setArchived] = useState(false);
  return (
    <ContextMenu>
      <ContextMenuTrigger className="context-note">
        <FileText size={18} />
        设计笔记
        {starred && <Star size={15} fill="currentColor" />}
        {archived && <small>已归档</small>}
      </ContextMenuTrigger>
      <ContextMenuContent surface="glass">
        <ContextMenuItem onSelect={() => setStarred(!starred)}>
          <Star />
          {starred ? "取消收藏" : "收藏"}
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onSelect={() => setArchived(!archived)}>
          <Folder />
          {archived ? "移出归档" : "归档"}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
