import { useSite } from "./site/Controls.js";
import { useState } from "react";
import { spring as createSpring } from "motion";
import { motion, useReducedMotion } from "motion/react";
import { Play, RotateCcw } from "lucide-react";
import { Button, Card, spring, Switch } from "@swell/ui";

const controls = [
  { key: "stiffness", label: "刚度", min: 50, max: 800, step: 10 },
  { key: "damping", label: "阻尼", min: 4, max: 60, step: 1 },
  { key: "mass", label: "质量", min: 0.2, max: 3, step: 0.05 },
] as const;
export type Parameters = Pick<typeof spring, "stiffness" | "damping" | "mass">;
const initial: Parameters = { stiffness: 260, damping: 14, mass: 1 };

// 直接采样 Motion 的弹簧求解器，让图中的位移与预览使用同一组物理参数。
function response(params: Parameters) {
  const simulation = createSpring({ ...params, keyframes: [0, 1] });
  return Array.from({ length: 201 }, (_, i) => simulation.next(i * 5).value);
}

const baseline = response(spring);
function Curve({
  params,
  compare,
  run,
}: {
  params: Parameters;
  compare: boolean;
  run: number;
}) {
  const reduced = useReducedMotion();
  const samples = response(params);
  const peak = Math.max(1.35, Math.max(...samples) + 0.08);
  const y = (v: number) => 166 - (v * 160) / peak;
  const path = (values: number[]) =>
    values
      .map((value, i) => (i ? "L" : "M") + i * 3 + " " + y(value))
      .join(" ");
  return (
    <>
      <div className="plot">
        <svg
          viewBox="0 0 600 176"
          preserveAspectRatio="none"
          role="img"
          aria-label="一秒内的弹簧位移曲线"
        >
          <defs>
            <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".16" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={path(samples) + " L600 166 H0 Z"} fill="url(#area)" />
          {compare && (
            <path
              d={path(baseline)}
              stroke="var(--sw-muted)"
              strokeDasharray="5 5"
              fill="none"
              vectorEffect="non-scaling-stroke"
              strokeWidth="1.5"
            />
          )}
          <path
            d={path(samples)}
            stroke="currentColor"
            fill="none"
            vectorEffect="non-scaling-stroke"
            strokeWidth="2.5"
          />
        </svg>
        <div className="time-axis">
          {[0, 250, 500, 750, 1000].map((t) => (
            <span key={t}>{t} ms</span>
          ))}
        </div>
      </div>
      <div className="tracks" key={run}>
        {[params, ...(compare ? [spring] : [])].map((preset, index) => (
          <div className="track" key={index}>
            <span>{index ? "默认" : "当前"}</span>
            <div className="rail">
              <motion.div
                className="slider"
                style={{ width: `calc(${100 / peak}% - 16px)` }}
                initial={reduced ? false : { x: "0%" }}
                animate={{ x: "100%" }}
                transition={{ ...preset, type: "spring" }}
              >
                <i />
              </motion.div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export function SpringLab({
  params,
  onChange,
}: {
  params: Parameters;
  onChange: (value: Parameters) => void;
}) {
  const { material } = useSite();
  const [compare, setCompare] = useState(true);
  const [run, setRun] = useState(0);
  function play() {
    setRun((count) => count + 1);
  }
  return (
    <Card className="lab">
      <section className="graph">
        <div className="row">
          <h2>弹簧曲线</h2>
          <div className="legend">
            <span>当前参数</span>
            {compare && <span>默认预设</span>}
          </div>
        </div>
        <Curve params={params} run={run} compare={compare} />
      </section>
      <section className="settings">
        <div className="row">
          <h2>参数调节</h2>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              onChange(initial);
              play();
            }}
          >
            <RotateCcw />
            重置
          </Button>
        </div>
        {controls.map(({ key, label, ...range }) => (
          <label key={key} className="parameter">
            <span className="row">
              <span>
                {label} <code>{key}</code>
              </span>
              <output>{params[key]}</output>
            </span>
            <input
              type="range"
              aria-label={label}
              {...range}
              value={params[key]}
              onChange={(event) =>
                onChange({ ...params, [key]: event.target.valueAsNumber })
              }
              onPointerUp={play}
              onKeyUp={play}
            />
          </label>
        ))}
        <div className="row actions">
          <label className="toggle">
            <Switch checked={compare} onCheckedChange={setCompare} />
            对比默认值
          </label>
          <Button material={material} onClick={play}>
            <Play fill="currentColor" />
            播放
          </Button>
        </div>
      </section>
    </Card>
  );
}
export { initial };
