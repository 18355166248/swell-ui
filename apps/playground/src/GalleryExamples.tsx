import { useState } from "react";
import {
  AtSign,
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

export function InputDemo() {
  const [error, setError] = useState(false);
  return (
    <div className="sample-stack">
      <Input
        prefix={<AtSign size={16} />}
        aria-label="用户名"
        defaultValue="swell"
        placeholder="输入用户名"
        clearable
        error={error}
        aria-describedby={error ? "username-error" : undefined}
        onChange={() => setError(false)}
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
  const [value, setValue] = useState("spring");
  return (
    <div className="sample-stack">
      <label htmlFor="preset">动效预设</label>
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
          <DrawerContent side={side}>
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
  const [value, setValue] = useState(64);
  const [pending, setPending] = useState(false);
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
        <TooltipContent>按 ⌘ K 打开命令面板</TooltipContent>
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
