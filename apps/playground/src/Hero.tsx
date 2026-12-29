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
import { Waves } from "./Artwork.js";

export function Hero() {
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
        <div className="eyebrow">
          <i /> Motion Playground
        </div>
        <h1>
          动效实验室<span>.</span>
        </h1>
        <p>从一次按压到一束流光，亲手试试每个细节。</p>
        <div className="hero-actions">
          <ShimmerButton onClick={() => change(100)}>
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
