import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const theme = readFileSync("src/tokens/theme.css", "utf8");

function luminance(color) {
  const rgb =
    color.length === 3 ? [...color].map((c) => c + c) : color.match(/../g);
  const [r, g, b] = rgb.map((hex) => {
    const channel = parseInt(hex, 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}

it.each(["light", "dark"])(
  "%s 主题的选中符号和语义前景对比度至少为 4.5",
  (name) => {
    const block = theme.split(`[data-theme="${name}"]`)[1].split("}")[0];
    const light = (token) =>
      luminance(block.match(new RegExp(`--sw-${token}: #([0-9a-f]+);`))[1]);
    for (const [fg, bg] of [
      ["on-accent", "accent"],
      ["warning-text", "surface"],
      ["success-text", "surface"],
    ]) {
      const pair = [light(fg), light(bg)];
      expect(
        (Math.max(...pair) + 0.05) / (Math.min(...pair) + 0.05),
      ).toBeGreaterThanOrEqual(4.5);
    }
  },
);
