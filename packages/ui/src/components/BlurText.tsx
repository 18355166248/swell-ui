import { motion } from "motion/react";
import type { ComponentProps } from "react";
import { easeOut } from "../motion/presets.js";
import { useMotionPreference } from "../motion/useMotionPreference.js";

export type BlurTextProps = Omit<ComponentProps<"span">, "children"> & {
  children: string;
  by?: "word" | "text";
  reducedMotion?: boolean;
};

function splitWords(text: string) {
  const parts = text.split(/(\s+)/);
  // 中文等没有空格分隔的文本用系统分词，旧 WebView 仍可按空白分段。
  if (typeof Intl.Segmenter !== "function") return parts;
  const segmenter = new Intl.Segmenter("zh", { granularity: "word" });
  return parts.flatMap((part) => {
    const words = Array.from(segmenter.segment(part)).filter(
      (item) => item.isWordLike,
    );
    if (words.length < 2) return [part];
    return words.map(({ index }, i) =>
      part.slice(i ? index : 0, words[i + 1]?.index),
    );
  });
}

export function BlurText({
  children,
  by = "word",
  reducedMotion,
  ...props
}: BlurTextProps) {
  const reduced = useMotionPreference();
  if (reduced || reducedMotion) return <span {...props}>{children}</span>;
  // 保留原始空白和朗读顺序，避免读屏逐个朗读动画片段。
  const parts = by === "word" ? splitWords(children) : [children];
  return (
    <span {...props}>
      <span className="swell:sr-only">{children}</span>
      <span aria-hidden="true" key={by + children}>
        {parts.map((part, index) =>
          !part.trim() ? (
            part
          ) : (
            <motion.span
              key={index}
              className="swell:inline-block"
              initial={{ opacity: 0, y: 5, filter: "blur(5px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{
                ...easeOut,
                duration: 0.48,
                delay: Math.min(index * 0.05, 1),
              }}
            >
              {part}
            </motion.span>
          ),
        )}
      </span>
    </span>
  );
}
