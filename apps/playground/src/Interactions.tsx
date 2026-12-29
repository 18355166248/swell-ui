import { useRef, useState } from "react";
import {
  ArrowUpRight,
  AudioLines,
  BookOpen,
  Cloud,
  Compass,
  Headphones,
  Heart,
  Laptop,
  Moon,
  Radio,
  RotateCw,
  Smartphone,
  X,
} from "lucide-react";
import {
  AnimatedBeam,
  BackgroundBeams,
  Button,
  Card,
  DynamicIsland,
  FloatingDock,
  LayoutTextFlip,
  MorphingDialog,
  MorphingDialogTrigger,
  MorphingDialogContainer,
  MorphingDialogContent,
  MorphingDialogTitle,
  MorphingDialogDescription,
  MorphingDialogClose,
  TextScramble,
  TiltCard3D,
  TiltCard3DItem,
  TracingBeam,
} from "@swell/ui";
import "./Interactions.css";

function DockExample() {
  const [selected, select] = useState("探索");
  const tools = [
    ["探索", Compass],
    ["书架", BookOpen],
    ["播客", Radio],
    ["收藏", Heart],
  ] as const;
  return (
    <div className="interaction-stack">
      <FloatingDock
        items={tools.map(([label, Icon]) => ({
          label,
          icon: <Icon color={label === selected ? "var(--blue)" : undefined} />,
          onClick: () => select(label),
        }))}
      />
      <output>{selected}</output>
    </div>
  );
}

function IslandExample() {
  return (
    <DynamicIsland
      aria-label="切换播放状态"
      states={[
        {
          value: "idle",
          size: "sm",
          content: (
            <>
              <Headphones size={16} /> 已连接
            </>
          ),
        },
        {
          value: "playing",
          content: (
            <>
              <AudioLines /> 夜航 · 正在播放
            </>
          ),
        },
        {
          value: "sleep",
          size: "lg",
          content: (
            <>
              <Moon /> 30 分钟后停止播放
            </>
          ),
        },
      ]}
    />
  );
}

function DialogExample() {
  return (
    <MorphingDialog>
      <MorphingDialogTrigger className="journey-cover">
        <span>沿海公路</span>
        <ArrowUpRight />
      </MorphingDialogTrigger>
      <MorphingDialogContainer>
        <MorphingDialogContent className="journey-detail">
          <div className="journey-cover" />
          <MorphingDialogTitle>沿海公路</MorphingDialogTitle>
          <MorphingDialogDescription>
            清晨六点，从海边出发。沿着山脚的公路往北骑，转过最后一道弯，灯塔和白色的浪花同时出现在眼前。
          </MorphingDialogDescription>
          <MorphingDialogClose asChild>
            <Button aria-label="关闭游记" variant="secondary" size="icon-sm">
              <X />
            </Button>
          </MorphingDialogClose>
        </MorphingDialogContent>
      </MorphingDialogContainer>
    </MorphingDialog>
  );
}

function TiltExample() {
  return (
    <TiltCard3D surface="glass" className="audio-pass">
      <TiltCard3DItem translateZ={24}>
        <Headphones /> SWELL RADIO
      </TiltCard3DItem>
      <TiltCard3DItem translateZ={54}>深夜电台</TiltCard3DItem>
      <TiltCard3DItem translateZ={36}>
        FM 89.6 <AudioLines />
      </TiltCard3DItem>
    </TiltCard3D>
  );
}

function BeamExample() {
  const container = useRef<HTMLDivElement>(null);
  const laptop = useRef<HTMLSpanElement>(null);
  const cloud = useRef<HTMLSpanElement>(null);
  const phone = useRef<HTMLSpanElement>(null);
  return (
    <div ref={container} className="sync-beams">
      <AnimatedBeam
        containerRef={container}
        fromRef={laptop}
        toRef={cloud}
        direction="both"
      />
      <AnimatedBeam
        containerRef={container}
        fromRef={cloud}
        toRef={phone}
        curvature={-32}
      />
      <span ref={laptop}>
        <Laptop />
      </span>
      <span ref={cloud}>
        <Cloud />
      </span>
      <span ref={phone}>
        <Smartphone />
      </span>
    </div>
  );
}

function TypeExample() {
  const [replay, setReplay] = useState(0);
  return (
    <div className="interaction-stack">
      <BackgroundBeams />
      <strong>
        <TextScramble replayKey={replay}>Swell</TextScramble>{" "}
        <LayoutTextFlip words={["UI", "Motion", "Studio"]} />
      </strong>
      <Button
        size="sm"
        variant="outline"
        onClick={() => setReplay((key) => key + 1)}
      >
        <RotateCw /> 重新解码
      </Button>
    </div>
  );
}

const examples = [
  ["FloatingDock", "滑过图标，或用左右键选择后按回车", DockExample],
  ["DynamicIsland", "点击胶囊，切换三种播放状态", IslandExample],
  ["MorphingDialog", "点击封面展开游记，按 Esc 收起", DialogExample],
  ["TiltCard3D", "移动光标，观察文字分层浮起", TiltExample],
  ["AnimatedBeam", "左侧双向同步，右侧单向传输", BeamExample],
  [
    "TextScramble · LayoutTextFlip",
    "重播解码，观察关键词轮换和背景光束",
    TypeExample,
  ],
] as const;

export function Interactions() {
  return (
    <section id="interactions" aria-labelledby="interaction-title">
      <div className="section-title">
        <h2 id="interaction-title">高阶交互</h2>
        <span>0.3.0</span>
      </div>
      <TracingBeam>
        <div className="grid-demos">
          {examples.map(([name, hint, Example]) => (
            <Card key={name} className="demo">
              <h3>{name}</h3>
              <div className="example">
                <Example />
              </div>
              <p>{hint}</p>
            </Card>
          ))}
        </div>
      </TracingBeam>
    </section>
  );
}
