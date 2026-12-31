import { createContext, useContext, useEffect, useState } from "react";
import {
  AudioLines,
  Boxes,
  Monitor,
  PanelsTopLeft,
  Check,
  CircleAlert,
  Layers,
  LayoutDashboard,
  Moon,
  SlidersHorizontal,
  Smartphone,
  Sun,
  Waves,
} from "lucide-react";
import {
  CopyButton,
  DynamicIsland,
  FloatingDock,
  type ButtonMaterial,
  type CopyButtonProps,
} from "@swell/ui";
import { materials, pages, type Page } from "./routes.js";

export function useFeedback() {
  const [notice, setNotice] = useState<{
    text: string;
    error: boolean;
    short: string;
  }>();
  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(undefined), 2400);
    return () => clearTimeout(timeout);
  }, [notice]);
  return {
    notice,
    notify: (text: string, short = text, error = false) =>
      setNotice(text ? { text, short, error } : undefined),
  };
}

export const SiteContext = createContext<
  | (ReturnType<typeof useFeedback> & {
      material: ButtonMaterial;
      changeMaterial: (value: ButtonMaterial) => void;
    })
  | null
>(null);

export function useSite() {
  return useContext(SiteContext)!;
}

export function SiteCopy({ onCopied, onCopyError, ...props }: CopyButtonProps) {
  const { notify } = useSite();
  return (
    <CopyButton
      {...props}
      onCopied={(text) => {
        notify("已复制到剪贴板", "已复制");
        onCopied?.(text);
      }}
      onCopyError={(error) => {
        notify("复制失败，请手动复制", "复制失败", true);
        onCopyError?.(error);
      }}
    />
  );
}

export function StatusIsland() {
  const { notice, notify, material } = useSite();
  const label = materials.find((item) => item.value === material)!.label;
  return (
    <div className="site-status" role="status" aria-live="polite">
      <DynamicIsland
        className="site-island"
        state={notice ? "notice" : "idle"}
        onStateChange={() => notify(notice ? "" : "全站材质 · " + label, label)}
        aria-label={notice?.text ?? "查看当前材质"}
        states={[
          {
            value: "idle",
            size: "sm",
            content: (
              <>
                <Waves size={16} />
                <span>{label}</span>
              </>
            ),
          },
          {
            value: "notice",
            content: (
              <>
                {notice?.error ? (
                  <CircleAlert size={16} />
                ) : (
                  <Check size={16} />
                )}
                <span>{notice?.text}</span>
                <span className="status-short">{notice?.short}</span>
              </>
            ),
          },
        ]}
      />
    </div>
  );
}

const icons = {
  site: LayoutDashboard,
  gallery: Boxes,
  "button-materials": SlidersHorizontal,
  lab: AudioLines,
  mobile: Smartphone,
  admin: PanelsTopLeft,
  desktop: Monitor,
};

export function SiteDock({
  page,
  jump,
  dark,
  toggleTheme,
}: {
  page: Page;
  jump: (page: Page) => void;
  dark: boolean;
  toggleTheme: () => void;
}) {
  const { material, changeMaterial } = useSite();
  const current = materials.findIndex((item) => item.value === material);
  const next = materials[(current + 1) % materials.length];
  return (
    <nav className="site-dock" aria-label="快捷导航">
      <FloatingDock
        surface="glass"
        items={[
          ...pages.map(({ id, label }) => {
            const Icon = icons[id];
            return {
              label: "前往" + label,
              icon: <Icon data-active={id === page} />,
              onClick: () => jump(id),
            };
          }),
          {
            label: "切换材质为" + next.label,
            icon: <Layers />,
            onClick: () => changeMaterial(next.value),
          },
          {
            label: dark ? "使用浅色主题" : "使用深色主题",
            icon: dark ? <Sun /> : <Moon />,
            onClick: toggleTheme,
          },
        ]}
      />
    </nav>
  );
}
