import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// 仅在判断冲突时忽略库前缀，让宿主的 p-3 等工具类仍能覆盖组件默认值。
const twMerge = extendTailwindMerge({
  experimentalParseClassName: ({ className, parseClassName }) =>
    parseClassName(className.replace(/^swell:/, "")),
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
