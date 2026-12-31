import { Fragment, useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  Boxes,
  Globe,
  Pause,
  Play,
  Plus,
  Puzzle,
  SquareTerminal,
} from "lucide-react";
import {
  AnimatedBeam,
  BackgroundBeams,
  BlurText,
  BorderBeam,
  Button,
  LayoutTextFlip,
  NumberCounter,
  TiltCard3D,
  TiltCard3DItem,
} from "@swell/ui";

import { useSite } from "./Controls.js";

function Signal({ paused }: { paused: boolean }) {
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const { material, notify } = useSite();
  const [playing, setPlaying] = useState(true);
  const live = playing && !paused;
  const [samples, setSamples] = useState([
    32, 38, 35, 43, 41, 52, 48, 50, 45, 54, 57, 53, 60, 58, 66, 63, 68,
  ]);
  const value = samples[samples.length - 1];
  function add(delta: number) {
    setSamples((values) => [
      ...values.slice(1),
      Math.max(0, values[values.length - 1] + delta),
    ]);
  }
  useEffect(() => {
    if (!live || reduced) return;
    const timer = setInterval(
      () => add(Math.floor(Math.random() * 12) - 5),
      2300,
    );
    return () => clearInterval(timer);
  }, [live, reduced]);
  const min = Math.min(...samples);
  const range = Math.max(1, Math.max(...samples) - min);
  const points = samples.map((sample, i) => [
    i * 20,
    66 - ((sample - min) / range) * 58,
  ]);
  // 中点插值使曲线经过每一个采样值，末端圆点和数字使用同一份数据。
  const line = points
    .slice(1)
    .reduce(
      (path, [x, y], i) =>
        path + ` C ${x - 10} ${points[i][1]} ${x - 10} ${y} ${x} ${y}`,
      "M 0 " + points[0][1],
    );
  return (
    <TiltCard3D surface="glass" maxTilt={9} className="signal-card">
      {!paused && <BorderBeam size={140} duration={6} color="#dcf5ff" />}
      <TiltCard3DItem className="site-row signal-head" translateZ={18}>
        <span>
          <Activity size={16} /> 波形采样
        </span>
        <span>{live && !reduced ? "实时模拟" : "手动"}</span>
      </TiltCard3DItem>
      <TiltCard3DItem translateZ={40} className="signal-value">
        <NumberCounter value={value} locales="en-US" /> <span>Hz</span>
      </TiltCard3DItem>
      <TiltCard3DItem translateZ={22}>
        <svg
          className="signal-graph"
          viewBox="-4 0 328 78"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="signal-fill" x2="0" y2="1">
              <stop stopColor="#82dfff" stopOpacity=".46" />
              <stop offset="1" stopColor="#82dfff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={line + " V78 H0 Z"} fill="url(#signal-fill)" />
          <path d={line} fill="none" stroke="#b5ecff" strokeWidth="2" />
          <circle
            cx="320"
            cy={points[points.length - 1][1]}
            r="3.5"
            fill="white"
          />
        </svg>
      </TiltCard3DItem>
      <TiltCard3DItem translateZ={32} className="site-line signal-controls">
        <Button
          material={material}
          onClick={() => {
            add(10);
            notify("采样频率 +10 Hz", "+10 Hz");
          }}
        >
          <Plus />
          10 Hz
        </Button>
        {!reduced && (
          <Button
            size="icon"
            material={material}
            disabled={paused}
            aria-label={live ? "暂停采样" : "开始采样"}
            onClick={() => {
              setPlaying(!playing);
              notify(
                live ? "已暂停采样" : "已开始采样",
                live ? "已暂停" : "采样中",
              );
            }}
          >
            {live ? <Pause /> : <Play />}
          </Button>
        )}
      </TiltCard3DItem>
    </TiltCard3D>
  );
}

export function Showcase({ paused }: { paused: boolean }) {
  const { material } = useSite();
  return (
    <section className="site-hero" aria-label="Swell UI">
      {!paused && <BackgroundBeams className="site-rays" count={10} />}
      <div className="site-intro">
        <div className="site-kicker">
          <i /> React 19 &nbsp; / &nbsp; v0.4.0
        </div>
        <h1>
          <BlurText>Swell UI</BlurText>
        </h1>
        <p>
          为
          <LayoutTextFlip
            interval={paused ? 0 : 3400}
            words={["桌面应用", "移动界面", "浏览器扩展", "Web 应用"]}
          />
          打造的 React 组件库
        </p>
        <div className="site-line">
          <Button asChild size="lg" className="explore">
            <a href="#gallery">
              浏览组件 <ArrowUpRight />
            </a>
          </Button>
          <Button
            size="lg"
            material={material}
            onClick={() =>
              document
                .querySelector(".site-demo")
                ?.scrollIntoView({ block: "start" })
            }
          >
            组合预览 <ArrowDown />
          </Button>
        </div>
      </div>
      <Signal paused={paused} />
    </section>
  );
}

const platforms = [
  ["swell-note", "Tauri", BookOpen],
  ["swell-interview", "Electron / Capacitor", SquareTerminal],
  ["Web", "React", Globe],
  ["Chrome 扩展", "Extension", Puzzle],
] as const;

export function Platforms() {
  const root = useRef<HTMLDivElement>(null);
  const core = useRef<HTMLDivElement>(null);
  const targets = [
    useRef<HTMLDivElement>(null),
    useRef<HTMLDivElement>(null),
    useRef<HTMLDivElement>(null),
    useRef<HTMLDivElement>(null),
  ];
  return (
    <section className="site-section" aria-labelledby="platform-title">
      <h2 id="platform-title">一套组件，四种运行环境</h2>
      <div ref={root} className="platforms">
        <div ref={core} className="platform-core">
          <Boxes /> @swell/ui
        </div>
        {platforms.map(([name, runtime, Icon], index) => (
          <Fragment key={name}>
            <AnimatedBeam
              containerRef={root}
              fromRef={core}
              toRef={targets[index]}
              duration={2.4 + index * 0.35}
              curvature={index < 2 ? -34 : 34}
            />
            <div className="platform-node" ref={targets[index]}>
              <Icon />
              <div>
                <strong>{name}</strong>
                <small>{runtime}</small>
              </div>
            </div>
          </Fragment>
        ))}
      </div>
    </section>
  );
}
