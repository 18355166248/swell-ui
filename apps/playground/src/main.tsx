import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  ArrowUpRight,
  Check,
  CodeXml,
  Layers,
  Moon,
  MousePointer2,
  Save,
  Square,
  Sun,
  Waves,
} from "lucide-react";
import {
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
  SwellMotionProvider,
} from "@swell/ui";
import "@swell/ui/styles.css";
import "./style.css";
import { initial, SpringLab } from "./SpringLab";

function Buttons() {
  const [state, setState] = useState<"idle" | "loading" | "success">("idle");
  const [last, setLast] = useState("");
  useEffect(() => {
    if (state === "idle") return;
    const id = setTimeout(
      () => setState(state === "loading" ? "success" : "idle"),
      state === "loading" ? 1100 : 1500,
    );
    return () => clearTimeout(id);
  }, [state]);
  return (
    <Card className="demo">
      <div className="row">
        <h2>
          按钮 <code>Button</code>
        </h2>
        <MousePointer2 size={18} />
      </div>
      <div className="variants">
        {(["primary", "secondary", "outline", "ghost", "danger"] as const).map(
          (variant) => (
            <Button
              key={variant}
              variant={variant}
              onClick={() => setLast(variant)}
            >
              {variant[0].toUpperCase() + variant.slice(1)}
            </Button>
          ),
        )}
      </div>
      <div className="row demo-bottom">
        <span aria-live="polite">
          {state === "loading"
            ? "正在保存…"
            : state === "success"
              ? "保存成功"
              : last
                ? "已点击 " + last
                : "体验加载与完成反馈"}
        </span>
        <Button
          loading={state === "loading"}
          success={state === "success"}
          onClick={() => setState("loading")}
        >
          <Save />
          模拟保存
        </Button>
      </div>
    </Card>
  );
}

function ExportPanel({ snippet }: { snippet: string }) {
  const [error, setError] = useState(false);
  return (
    <Card className="demo">
      <div className="row">
        <h2>
          导出参数 <code>Dialog & CopyButton</code>
        </h2>
        <CodeXml size={19} />
      </div>
      <div className="snippet">
        <code>{snippet}</code>
        <CopyButton
          text={snippet}
          aria-label="复制参数"
          onCopyError={() => setError(true)}
          onCopied={() => setError(false)}
        />
      </div>
      <div className="row demo-bottom">
        <span role="status">
          {error ? "剪贴板不可用，请手动复制" : "可直接传给 Motion"}
        </span>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">
              查看代码
              <ArrowUpRight />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>弹簧动效代码</DialogTitle>
              <DialogDescription>
                将当前参数应用到面板的进场动画。
              </DialogDescription>
            </DialogHeader>
            <pre>{`<motion.div
  initial={{ y: 24 }}
  animate={{ y: 0 }}
  transition={${snippet}}
/>`}</pre>
            <DialogFooter>
              <DialogClose asChild>
                <Button>完成</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Card>
  );
}

const cards = [
  ["default", "默认", Square],
  ["elevated", "浮起", Layers],
  ["glass", "毛玻璃", Waves],
  ["interactive", "悬停抬升", Activity],
] as const;

function App() {
  const [dark, setDark] = useState(
    () => window.matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const [params, setParams] = useState(initial);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);
  const snippet = `{ type: "spring", stiffness: ${params.stiffness}, damping: ${params.damping}, mass: ${params.mass} }`;
  return (
    <SwellMotionProvider>
      <header>
        <div className="frame row">
          <div className="brand">
            <Waves size={25} strokeWidth={2.7} />
            Swell UI<span>Playground</span>
          </div>
          <div className="themes" role="group" aria-label="主题">
            <Button
              size="icon"
              variant="ghost"
              aria-pressed={!dark}
              aria-label="浅色"
              onClick={() => setDark(false)}
            >
              <Sun />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              aria-pressed={dark}
              aria-label="深色"
              onClick={() => setDark(true)}
            >
              <Moon />
            </Button>
          </div>
        </div>
      </header>
      <main className="frame">
        <div className="intro">
          <h1>动效实验室</h1>
          <p>拖动滑块调整弹簧参数，播放并对比组件的回弹效果。</p>
        </div>
        <SpringLab params={params} onChange={setParams} />
        <div className="demos">
          <Buttons />
          <ExportPanel snippet={snippet} />
        </div>
        <h2 className="card-heading">
          卡片层次 <code>Card</code>
        </h2>
        <div className="cards">
          {cards.map(([variant, title, Icon]) => (
            <Card key={variant} variant={variant}>
              <Icon size={21} />
              <strong>{title}</strong>
              <code>{variant}</code>
            </Card>
          ))}
        </div>
        <footer>
          <Check size={14} /> 动效跟随系统的「减少动态效果」设置
        </footer>
      </main>
    </SwellMotionProvider>
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
