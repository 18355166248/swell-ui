import { useEffect, useState } from "react";
import {
  Activity,
  Minus,
  MousePointer2,
  Plus,
  Shuffle,
  Sparkles,
} from "lucide-react";
import {
  Button,
  Card,
  ClickSpark,
  Magnetic,
  NumberCounter,
  ShimmerButton,
} from "@swell/ui";
import { useReducedMotion } from "motion/react";
import { useSite } from "./site/Controls.js";
import { Waves } from "./Artwork.js";

export function Hero() {
  const { material } = useSite();
  const [count, setCount] = useState(12864);
  const reduced = useReducedMotion();
  const [live, setLive] = useState(!reduced);
  useEffect(() => {
    if (!live) return;
    const timer = setInterval(
      () => setCount((n) => n + 1 + Math.floor(Math.random() * 9)),
      3200,
    );
    return () => clearInterval(timer);
  }, [live]);
  function change(by: number) {
    setLive(false);
    setCount((n) => n + by);
  }
  return (
    <section className="hero">
      <Waves />
      <div className="hero-intro">
        <h2>计数与点击反馈</h2>
        <div className="hero-actions">
          <ShimmerButton material={material} onClick={() => change(100)}>
            <Sparkles />
            流光按钮
          </ShimmerButton>
          <Magnetic>
            <ClickSpark color="#3478ff" radius={52}>
              <Button variant="outline" onClick={() => change(1)}>
                <MousePointer2 />
                磁吸火花
              </Button>
            </ClickSpark>
          </Magnetic>
        </div>
      </div>
      <Card variant="glass" className="counter">
        <div className="row">
          <span>
            <Activity size={17} />
            NumberFlow
          </span>
          <button
            className="live"
            aria-pressed={live}
            onClick={() => setLive((v) => !v)}
          >
            <i />
            {live ? "实时" : "已暂停"}
          </button>
        </div>
        <NumberCounter value={count} locales="en-US" />
        <div className="counter-actions">
          <Button
            size="icon"
            variant="outline"
            aria-label="减一"
            onClick={() => change(-1)}
          >
            <Minus />
          </Button>
          <Button
            size="icon"
            variant="outline"
            aria-label="加一"
            onClick={() => change(1)}
          >
            <Plus />
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setLive(false);
              setCount(1000 + Math.floor(Math.random() * 99000));
            }}
          >
            <Shuffle />
            随机数值
          </Button>
        </div>
      </Card>
    </section>
  );
}
