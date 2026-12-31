export const pages = [
  { id: "site", label: "组合预览", short: "预览" },
  { id: "gallery", label: "组件库", short: "组件" },
  { id: "button-materials", label: "按钮材质", short: "材质" },
  { id: "mobile", label: "移动端", short: "移动" },
  { id: "admin", label: "后台", short: "后台" },
  { id: "desktop", label: "桌面", short: "桌面" },
  { id: "lab", label: "动效实验室", short: "动效" },
] as const;
export const categories = [
  { value: "all", label: "全部" },
  { value: "controls", label: "按钮与微交互" },
  { value: "forms", label: "表单" },
  { value: "feedback", label: "反馈与浮层" },
  { value: "cards", label: "卡片与玻璃质感" },
  { value: "motion", label: "动效原语" },
] as const;
export const materials = [
  { value: "default", label: "默认" },
  { value: "frosted", label: "磨砂" },
  { value: "glass", label: "透明玻璃" },
  { value: "liquid", label: "真实折射" },
] as const;

export type Page = (typeof pages)[number]["id"];
export type Category = (typeof categories)[number]["value"];
export type Navigate = (hash: string, replace?: boolean) => void;

export function readRoute(hash: string) {
  let fragment = hash.slice(1);
  try {
    fragment = decodeURIComponent(fragment);
  } catch {
    // 地址栏可能还含有不完整的转义序列，回到首页。
    fragment = "";
  }
  const [name, detail = ""] = fragment.split("/");
  const target =
    name === "glass-button"
      ? "component-LiquidGlassButton"
      : name.startsWith("component-")
        ? name
        : "";
  const page =
    pages.find((item) => item.id === (target ? "gallery" : name)) ?? pages[0];
  const category =
    categories.find((item) => item.value === detail) ?? categories[0];
  const material =
    materials.find((item) => item.value === detail) ?? materials[3];
  return { page, detail, target, category, material };
}

// 新打开的深链应优先定位组件，返回曾浏览过的目录则优先回到离开位置。
export function scrollDestination(options: {
  targetExists: boolean;
  returning: boolean;
  previous: string;
  hash: string;
  saved?: number;
}) {
  const { targetExists, returning, previous, hash, saved } = options;
  if (targetExists && (!returning || saved === undefined)) return "target";
  const page = readRoute(hash).page.id;
  if (returning || !previous || readRoute(previous).page.id !== page)
    return saved ?? 0;
  return page === "gallery" ? 0 : null;
}
