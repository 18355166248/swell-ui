import { useRef, useState } from "react";
import {
  ArrowUpRight,
  BellRing,
  Bookmark,
  Check,
  ChevronRight,
  Compass,
  Ellipsis,
  Heart,
  Inbox,
  Moon,
  PanelBottom,
  Sun,
  Trash2,
} from "lucide-react";
import { Checkbox, Switch } from "@swell/ui";
import {
  ActionSheet,
  BottomSheet,
  Button,
  MobileTabBar,
  SwellMotionProvider,
  ToastProvider,
  Toaster,
  useToast,
  type Surface,
} from "@swell/ui/mobile";
import lake from "./site/lake.webp";
import swell from "./site/swell.webp";
import "./MobilePreview.css";

const tabs = [
  { value: "explore", label: "探索", icon: <Compass size={21} /> },
  { value: "saved", label: "收藏", icon: <Bookmark size={21} /> },
  { value: "inbox", label: "消息", icon: <Inbox size={21} />, badge: 2 },
] as const;

const stories = {
  explore: {
    title: "湖畔的清晨",
    description:
      "从木栈道出发，沿着湖岸慢慢走。第一束光落在水面，风把远山的倒影吹成了细碎的波纹。",
    image: lake,
  },
  saved: {
    title: "潮汐与风",
    description:
      "沿海岸线向北，等一场潮汐。把浪花、礁石和远处的帆船一起收入相册。",
    image: swell,
  },
  inbox: {
    title: "两封旅行来信",
    description: "朋友与你分享了湖畔的散步路线和沿海旅行相册。",
    image: lake,
  },
};

function Phone({ surface }: { surface: Surface }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [tab, setTab] = useState<keyof typeof stories>("explore");
  const [compact, setCompact] = useState(false);
  const [panel, setPanel] = useState<"details" | "actions" | null>(null);
  const { toast, dismiss } = useToast();
  const notice = useRef<number | null>(null);
  const story = stories[tab];
  function clearNotice() {
    if (notice.current !== null) dismiss(notice.current);
    notice.current = null;
  }
  function notify(message: string) {
    clearNotice();
    notice.current = toast({ message, variant: "success" });
  }
  function changePanel(next: typeof panel) {
    // 只在打开时清掉旧提示，关闭时保留操作回调刚发出的通知。
    if (next) clearNotice();
    setPanel(next);
  }
  return (
    <div className="mobile-phone" ref={setContainer}>
      <div className="mobile-scroll">
        <div
          className="mobile-photo"
          style={{ backgroundImage: "url(" + story.image + ")" }}
        >
          <span>SWELL / {tabs.find((item) => item.value === tab)?.label}</span>
          <h2>{story.title}</h2>
        </div>
        <div className="mobile-list">
          <BottomSheet
            surface={surface}
            open={panel === "details"}
            onOpenChange={(open) => changePanel(open ? "details" : null)}
            container={container}
            title={story.title}
            trigger={
              <button type="button">
                <PanelBottom />
                阅读详情 <small>BottomSheet</small>
                <ChevronRight />
              </button>
            }
          >
            <div className="mobile-article">
              <p>轻点或上下拖动把手切换 45% 和 85% 高度，下拉关闭。</p>
              <p>{story.description}</p>
              <Button onClick={() => changePanel(null)}>完成阅读</Button>
              <img src={story.image} alt={story.title} />
            </div>
          </BottomSheet>
          <ActionSheet
            open={panel === "actions"}
            onOpenChange={(open) => changePanel(open ? "actions" : null)}
            surface={surface}
            container={container}
            title="管理手记"
            trigger={
              <button type="button">
                <Ellipsis />
                更多操作 <small>ActionSheet</small>
                <ChevronRight />
              </button>
            }
            groups={[
              {
                items: [
                  {
                    label: "加入收藏",
                    icon: <Heart size={18} />,
                    onSelect: () => notify("手记已收藏"),
                  },
                  {
                    label: "分享链接",
                    icon: <ArrowUpRight size={18} />,
                    disabled: true,
                  },
                ],
              },
              {
                items: [
                  {
                    label: "移至回收站",
                    icon: <Trash2 size={18} />,
                    destructive: true,
                    onSelect: () => notify("已模拟移至回收站"),
                  },
                ],
              },
            ]}
          />
          <button
            type="button"
            onClick={() => notify("已保存，向左或向右滑动关闭")}
          >
            <BellRing />
            显示通知 <small>Toast</small>
            <ChevronRight />
          </button>
        </div>
        <div className="mobile-targets">
          <div>
            <strong>触控热区</strong>
            <p>点击虚线内的空白对比</p>
          </div>
          <span>
            <button
              type="button"
              aria-label="紧凑热区"
              aria-pressed={compact}
              onClick={() => setCompact(!compact)}
            >
              <Check size={14} />
            </button>
            16 px
          </span>
          <span>
            <Checkbox aria-label="触控热区" defaultChecked />
            44 px
          </span>
        </div>
      </div>
      <MobileTabBar
        items={tabs}
        surface={surface}
        value={tab}
        onValueChange={setTab}
      />
      {/* 同步卸载通知容器，避免退场中的旧提示挡住操作项。 */}
      {!panel && <Toaster className="mobile-toast" />}
    </div>
  );
}

export function MobilePreview({
  dark,
  toggleTheme,
}: {
  dark: boolean;
  toggleTheme: () => void;
}) {
  const [surface, setSurface] = useState<Surface>("glass");
  const [reduced, setReduced] = useState(false);
  return (
    <section className="mobile-preview">
      <div className="mobile-settings">
        <div className="site-row">
          <h1>
            移动端 <small>375 × 812</small>
          </h1>
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={toggleTheme}
            aria-label={dark ? "预览浅色" : "预览深色"}
          >
            {dark ? <Sun /> : <Moon />}
          </Button>
        </div>
        <div className="mobile-surfaces" role="group" aria-label="预览材质">
          {(["default", "frosted", "glass"] as const).map((value, i) => (
            <button
              key={value}
              type="button"
              aria-pressed={surface === value}
              onClick={() => setSurface(value)}
            >
              {["默认", "磨砂", "玻璃"][i]}
            </button>
          ))}
        </div>
        <label className="site-row">
          减弱动效
          <Switch checked={reduced} onCheckedChange={setReduced} />
        </label>
      </div>
      <SwellMotionProvider reducedMotion={reduced ? "always" : "user"}>
        <ToastProvider duration={0}>
          <Phone surface={surface} />
        </ToastProvider>
      </SwellMotionProvider>
    </section>
  );
}
