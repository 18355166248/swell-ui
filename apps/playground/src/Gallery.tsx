import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Box,
  Check,
  CloudSun,
  CodeXml,
  Download,
  Fingerprint,
  Layers3,
  MousePointer2,
  Move,
  Plus,
  Save,
  Sun,
  Zap,
} from "lucide-react";
import {
  type ButtonMaterial,
  AnimatedTabs,
  BorderBeam,
  Button,
  Card,
  CopyButton,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  SpotlightCard,
  Switch,
} from "@swell/ui";
import {
  GlassButtonDemo,
  GuideDemo,
  NoteDemo,
  UploadDemo,
} from "./ButtonExamples.js";
import { ButtonMaterials } from "./ButtonMaterials.js";
import {
  NoteFields,
  NoteHistory,
  NotePopover,
  NoteAlert,
} from "./NoteExamples.js";
import { Landscape, Prism } from "./Artwork.js";

import {
  InputDemo,
  ButtonSizesDemo,
  CheckboxDemo,
  DropdownDemo,
  ContextDemo,
  SelectDemo,
  ToastDemo,
  DrawerDemo,
  ProgressDemo,
  TooltipDemo,
  BlurDemo,
  ShineDemo,
  RippleDemo,
} from "./GalleryExamples.js";

export const categories = [
  { value: "all", label: "全部" },
  { value: "controls", label: "按钮与微交互" },
  { value: "forms", label: "表单" },
  { value: "feedback", label: "反馈与浮层" },
  { value: "cards", label: "卡片与玻璃质感" },
  { value: "motion", label: "动效原语" },
] as const;
export type Category = (typeof categories)[number]["value"];

const variants = [
  "primary",
  "secondary",
  "outline",
  "ghost",
  "danger",
  "shimmer",
  "default",
  "destructive",
  "link",
  "clean",
  "raised",
  "cta",
  "floating",
  "glass",
] as const;
function ButtonDemo({ material }: { material?: ButtonMaterial }) {
  const [variant, setVariant] = useState<(typeof variants)[number]>("primary");
  const [state, setState] = useState<
    "idle" | "hover" | "press" | "loading" | "success"
  >("idle");
  useEffect(() => {
    if (state !== "loading" && state !== "success") return;
    const id = setTimeout(
      () => setState(state === "loading" ? "success" : "idle"),
      state === "loading" ? 1100 : 1600,
    );
    return () => clearTimeout(id);
  }, [state]);
  const busy = state === "loading" || state === "success";
  return (
    <div className="button-demo">
      <select
        aria-label="按钮样式"
        value={variant}
        onChange={(event) => setVariant(event.target.value as typeof variant)}
      >
        {variants.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
      <Button
        variant={variant}
        material={material}
        className="save"
        loading={state === "loading"}
        success={state === "success"}
        onPointerEnter={() => !busy && setState("hover")}
        onPointerLeave={() => !busy && setState("idle")}
        onPointerDown={() => !busy && setState("press")}
        onPointerCancel={() => !busy && setState("idle")}
        onClick={() => setState("loading")}
      >
        <Save />
        保存更改
      </Button>
      <div className="steps" aria-live="polite">
        {Object.entries({
          idle: "默认",
          hover: "悬停",
          press: "按压",
          loading: "加载",
          success: "完成",
        }).map(([key, label]) => (
          <span key={key} data-active={state === key}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

function GlassDemo() {
  const [day, setDay] = useState(false);
  return (
    <div className="scenery" data-day={day}>
      <Landscape />
      <Card variant="glass" className="weather">
        <div>
          <strong>{day ? "26" : "21"}°</strong>
          <span>{day ? "晴朗" : "晚霞"} · 杭州</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label="切换昼夜"
          onClick={() => setDay(!day)}
        >
          {day ? <Sun /> : <CloudSun />}
        </Button>
      </Card>
    </div>
  );
}

function SwitchDemo() {
  return (
    <div className="switches">
      <label>
        <Zap size={16} />
        触感反馈
        <Switch defaultChecked />
      </label>
      <label>
        <Layers3 size={16} />
        背景模糊
        <Switch />
      </label>
    </div>
  );
}

function CopyDemo({
  text,
  material,
}: {
  text: string;
  material?: ButtonMaterial;
}) {
  const [error, setError] = useState(false);
  return (
    <div className="copy-demo">
      <div className="snippet">
        <code>{text}</code>
        <CopyButton
          text={text}
          aria-label="复制参数"
          material={material}
          onCopyError={() => setError(true)}
          onCopied={() => setError(false)}
        />
      </div>
      {error && <span role="status">剪贴板不可用，请手动复制</span>}
    </div>
  );
}

function DialogDemo({
  text,
  material,
}: {
  text: string;
  material?: ButtonMaterial;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" material={material}>
          <CodeXml />
          查看代码
          <ArrowUpRight />
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton surface="glass">
        <DialogHeader>
          <DialogTitle>弹簧动效代码</DialogTitle>
          <DialogDescription>将当前弹簧参数应用到进场动画。</DialogDescription>
        </DialogHeader>
        <pre>{`<motion.div
  initial={{ y: 24 }}
  animate={{ y: 0 }}
  transition={${text}}
/>`}</pre>
        <DialogFooter showCloseButton>
          <DialogClose asChild>
            <Button material={material}>
              <Check />
              完成
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function BeamDemo() {
  const [fast, setFast] = useState(false);
  return (
    <Card className="beam-card">
      <BorderBeam duration={fast ? 1.6 : 5} size={150} color="#3994ff" />
      <Box size={22} />
      <strong>Swell UI</strong>
      <Button variant="secondary" size="sm" onClick={() => setFast(!fast)}>
        {fast ? "减速" : "加速"}
      </Button>
    </Card>
  );
}

function TabsDemo() {
  const [tab, setTab] = useState("design");
  return (
    <AnimatedTabs
      aria-label="展示模式"
      value={tab}
      onValueChange={setTab}
      items={[
        {
          value: "design",
          label: (
            <>
              <Layers3 size={15} />
              设计
            </>
          ),
        },
        {
          value: "code",
          label: (
            <>
              <CodeXml size={15} />
              代码
            </>
          ),
        },
        {
          value: "export",
          label: (
            <>
              <Download size={15} />
              导出
            </>
          ),
        },
      ]}
    />
  );
}

function InteractiveDemo() {
  const [added, setAdded] = useState(false);
  return (
    <Card variant="interactive" className="interactive-card">
      <span>
        <Fingerprint />
      </span>
      <strong>触感动效</strong>
      <Button
        size="icon"
        aria-pressed={added}
        aria-label="收藏触感动效"
        variant="ghost"
        onClick={() => setAdded(!added)}
      >
        {added ? <Check /> : <Plus />}
      </Button>
    </Card>
  );
}

export function Gallery({
  category,
  snippet,
}: {
  category: Category;
  snippet: string;
}) {
  const [material, setMaterial] = useState<ButtonMaterial | undefined>(() =>
    location.hash === "#button-materials" ? "liquid" : undefined,
  );
  const items: {
    name: string;
    hint: string;
    groups: Category[];
    content: ReactNode;
    theme?: string;
  }[] = [
    {
      name: "Button",
      hint: "点击保存，体验五种状态",
      groups: ["controls"],
      content: <ButtonDemo material={material} />,
    },
    {
      name: "Liquid Glass Button",
      hint: "切换对比边缘弯折，点图标换背景",
      groups: ["controls"],
      content: <GlassButtonDemo />,
      theme: "glass-player",
    },
    {
      name: "Button Sizes",
      hint: "选择图标尺寸，或用链接回到顶部",
      groups: ["controls"],
      content: <ButtonSizesDemo />,
    },
    {
      name: "Spotlight Card",
      hint: "移动光标，追踪光源",
      groups: ["cards", "motion"],
      content: <Prism />,
      theme: "spot",
    },
    {
      name: "Liquid Glass",
      hint: "点击天气图标，切换昼夜",
      groups: ["cards"],
      content: <GlassDemo />,
      theme: "glass",
    },
    {
      name: "文件上传",
      hint: "切换示例图片，模拟上传与完成反馈",
      groups: ["controls"],
      content: <UploadDemo material={material} />,
    },
    {
      name: "新手引导",
      hint: "悬停或聚焦箭头按钮，点击翻页",
      groups: ["controls"],
      content: <GuideDemo material={material} />,
      theme: "guide",
    },
    {
      name: "笔记工具栏",
      hint: "收藏、置顶、复制，点铅笔改标题",
      groups: ["controls"],
      content: <NoteDemo material={material} />,
    },
    {
      name: "Switch",
      hint: "按住开关，观察滑块拉伸",
      groups: ["controls", "forms"],
      content: <SwitchDemo />,
      theme: "compact",
    },
    {
      name: "Copy Button",
      hint: "复制当前弹簧参数",
      groups: ["controls"],
      content: <CopyDemo text={snippet} material={material} />,
      theme: "wide",
    },
    {
      name: "Dialog",
      hint: "打开面板，按 Esc 关闭",
      groups: ["controls", "feedback"],
      content: <DialogDemo text={snippet} material={material} />,
    },
    {
      name: "Border Beam",
      hint: "切换边缘光束的速度",
      groups: ["cards", "motion"],
      content: <BeamDemo />,
      theme: "beam wide",
    },
    {
      name: "Animated Tabs",
      hint: "切换选项，观察弹性滑动",
      groups: ["motion"],
      content: <TabsDemo />,
    },
    {
      name: "Interactive Card",
      hint: "悬停抬升，点击收藏",
      groups: ["cards"],
      content: <InteractiveDemo />,
      theme: "compact",
    },
    {
      name: "Popover · Glass",
      hint: "选择材质，再点按钮查看笔记详情",
      groups: ["feedback", "cards"],
      content: <NotePopover />,
      theme: "glass",
    },
    {
      name: "Scroll Area + Badge + Separator",
      hint: "滚动浏览版本，点击箭头回到最新记录",
      groups: ["controls", "cards"],
      content: <NoteHistory />,
    },
    {
      name: "Textarea + Radio Group",
      hint: "切换可见范围，清空摘要后尝试保存",
      groups: ["forms"],
      content: <NoteFields />,
    },
    {
      name: "Alert Dialog",
      hint: "确认移动到废纸篓，或取消并保留",
      groups: ["feedback"],
      content: <NoteAlert />,
    },
    {
      name: "Input",
      hint: "清除内容，或模拟校验失败",
      groups: ["forms"],
      content: <InputDemo />,
    },
    {
      name: "Select",
      hint: "用方向键选择，按回车确认",
      groups: ["forms"],
      content: <SelectDemo />,
    },
    {
      name: "Checkbox + Label",
      hint: "切换单项，观察全选框的半选状态",
      groups: ["forms"],
      content: <CheckboxDemo />,
    },
    {
      name: "Dropdown Menu",
      hint: "展开「移动到」选择文件夹",
      groups: ["feedback", "controls"],
      content: <DropdownDemo />,
    },
    {
      name: "Context Menu",
      hint: "右键或长按笔记，打开快捷菜单",
      groups: ["feedback"],
      content: <ContextDemo />,
    },
    {
      name: "Progress",
      hint: "拖动滑块，切换不定进度",
      groups: ["feedback"],
      content: <ProgressDemo />,
    },
    {
      name: "Toast",
      hint: "点击通知，悬停暂停倒计时",
      groups: ["feedback"],
      content: <ToastDemo />,
    },
    {
      name: "Drawer",
      hint: "选择抽屉的滑入方向",
      groups: ["feedback"],
      content: <DrawerDemo />,
    },
    {
      name: "Tooltip",
      hint: "悬停或用 Tab 聚焦按钮",
      groups: ["feedback"],
      content: <TooltipDemo />,
    },
    {
      name: "Blur Text",
      hint: "切换逐词与整段渐显",
      groups: ["motion"],
      content: <BlurDemo />,
    },
    {
      name: "Shiny Text",
      hint: "暂停高光，切换主题观察对比",
      groups: ["motion"],
      content: <ShineDemo />,
    },
    {
      name: "Ripple Button",
      hint: "点击不同位置，观察波纹起点",
      groups: ["controls", "motion"],
      content: <RippleDemo material={material} />,
    },
  ];
  const visible = items.filter(
    (item) => category === "all" || item.groups.includes(category),
  );
  return (
    <section className="gallery">
      <div className="section-title">
        <h2>组件画廊</h2>
        <span>{String(visible.length).padStart(2, "0")}</span>
      </div>
      {(category === "all" || category === "controls") && (
        <ButtonMaterials
          material={material ?? "default"}
          onChange={setMaterial}
        />
      )}
      <div className="grid-demos" data-category={category}>
        {visible.map(({ name, hint, content, theme }) => {
          const Shell = theme === "spot" ? SpotlightCard : Card;
          return (
            <Shell
              key={name}
              className={`demo ${theme ?? ""}`}
              {...(theme === "spot" ? { color: "#67bdff" } : {})}
            >
              <h3>{name}</h3>
              <div className="example">{content}</div>
              <p>
                {theme === "spot" ? <Move /> : <MousePointer2 />}
                {hint}
              </p>
            </Shell>
          );
        })}
      </div>
    </section>
  );
}
