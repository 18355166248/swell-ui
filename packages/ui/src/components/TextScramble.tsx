import { useEffect, useState, type ComponentProps } from "react";
import { useMotionPreference as useReducedMotion } from "../motion/useMotionPreference.js";

export type TextScrambleProps = Omit<ComponentProps<"span">, "children"> & {
  children: string;
  /** 改变此值可重新播放相同的文本。 */
  replayKey?: string | number;
  /** 解码时长，单位为秒。 */
  duration?: number;
  characters?: string;
};

export function TextScramble({
  children,
  replayKey,
  duration = 0.8,
  characters = "0123456789ABCDEF+",
  ...props
}: TextScrambleProps) {
  const reduced = useReducedMotion();
  const [frame, setFrame] = useState(children);
  useEffect(() => {
    if (reduced || !children || !characters || duration <= 0) {
      setFrame(children);
      return;
    }
    const letters =
      typeof Intl.Segmenter === "function"
        ? Array.from(
            new Intl.Segmenter().segment(children),
            (part) => part.segment,
          )
        : Array.from(children);
    const pool = Array.from(characters);
    const started = Date.now();
    function update() {
      const progress = (Date.now() - started) / (duration * 1000);
      if (progress >= 1) {
        setFrame(children);
        clearInterval(timer);
        return;
      }
      const resolved = Math.floor(progress * letters.length);
      setFrame(
        letters
          .map((char, index) =>
            index < resolved || !char.trim()
              ? char
              : pool[Math.floor(Math.random() * pool.length)],
          )
          .join(""),
      );
    }
    const timer = setInterval(update, 32);
    update();
    return () => clearInterval(timer);
  }, [children, duration, characters, replayKey, reduced]);

  return (
    <span {...props}>
      <span className="swell:sr-only">{children}</span>
      <span aria-hidden="true">{reduced ? children : frame}</span>
    </span>
  );
}
