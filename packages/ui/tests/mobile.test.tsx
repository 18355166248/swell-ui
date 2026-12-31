import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import {
  ActionSheet,
  BottomSheet,
  MobileTabBar,
  SwellMotionProvider,
  ToastProvider,
  Toaster,
  useToast,
} from "../src/mobile.js";
import { FloatingDock } from "../src/desktop.js";

afterEach(() => {
  vi.unstubAllGlobals();
});

// JSDOM 26 缺少 PointerEvent 和指针捕获，真实捕获与滚动另在 Ego 验证。
function pointerTarget(element: HTMLElement) {
  vi.stubGlobal(
    "PointerEvent",
    class extends MouseEvent {
      pointerId = 1;
    },
  );
  element.setPointerCapture = vi.fn();
  return (x: number, y: number, cancel = false) => {
    fireEvent.pointerDown(element, { clientX: 0, clientY: 0 });
    fireEvent.pointerMove(element, { clientX: x, clientY: y });
    if (cancel) fireEvent.pointerCancel(element);
    else fireEvent.pointerUp(element, { clientX: x, clientY: y });
  };
}

it("BottomSheet 按可用高度吸附，取消不切档，下拉关闭后重新打开从最低档开始", () => {
  render(
    <BottomSheet
      title="手记"
      snapPoints={[0.85, 0.45, 0.45, -1, Infinity]}
      trigger={<button>打开</button>}
      disableExitAnimation
    >
      正文
    </BottomSheet>,
  );
  const trigger = screen.getByText("打开");
  fireEvent.click(trigger);
  const panel = screen.getByRole("dialog", { name: "手记" });
  const handle = screen.getByRole("button", { name: "调整面板高度" });
  vi.spyOn(panel, "getBoundingClientRect").mockImplementation(
    () => new DOMRect(0, 0, 375, parseFloat(panel.style.height) * 8),
  );
  vi.spyOn(
    panel.previousElementSibling!,
    "getBoundingClientRect",
  ).mockReturnValue(new DOMRect(0, 0, 375, 800));
  const drag = pointerTarget(handle);
  expect(panel.style.height).toBe("45%");
  drag(0, -250, true);
  expect(panel.style.height).toBe("45%");
  drag(0, -250);
  fireEvent.click(handle, { detail: 1 });
  expect(panel.style.height).toBe("85%");
  fireEvent.keyDown(handle, { key: "ArrowDown" });
  expect(panel.style.height).toBe("45%");
  drag(0, 70);
  expect(panel).toBeInTheDocument();
  drag(0, 90);
  expect(panel).not.toBeInTheDocument();
  fireEvent.click(trigger);
  expect(screen.getByRole("dialog").style.height).toBe("45%");
});

it.each([
  [514, 231.296875],
  [812, 365.390625],
])("BottomSheet 容器 %ipx 最低档严格超过 80px 才关闭", (available, start) => {
  const change = vi.fn();
  render(
    <BottomSheet
      title="关闭边界"
      defaultOpen
      onOpenChange={change}
      disableExitAnimation
    />,
  );
  const panel = screen.getByRole("dialog");
  vi.spyOn(
    panel.previousElementSibling!,
    "getBoundingClientRect",
  ).mockReturnValue(new DOMRect(0, 0, 375, available));
  vi.spyOn(panel, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, 0, 375, start),
  );
  const drag = pointerTarget(
    screen.getByRole("button", { name: "调整面板高度" }),
  );
  for (const delta of [79, 80]) {
    drag(0, delta);
    expect(change).not.toHaveBeenCalled();
    expect(panel).toBeInTheDocument();
    expect(panel.style.height).toBe("45%");
  }
  drag(0, 81);
  expect(change).toHaveBeenCalledExactlyOnceWith(false);
  expect(panel).not.toBeInTheDocument();
});

it("BottomSheet 从高档回落中再次下拉，按容器高度判断最低档和关闭阈值", () => {
  const change = vi.fn();
  render(
    <BottomSheet
      title="过渡中断"
      defaultOpen
      onOpenChange={change}
      disableExitAnimation
    />,
  );
  const panel = screen.getByRole("dialog");
  const handle = screen.getByRole("button", { name: "调整面板高度" });
  vi.spyOn(
    panel.previousElementSibling!,
    "getBoundingClientRect",
  ).mockReturnValue(new DOMRect(0, 0, 375, 800));
  const drag = pointerTarget(handle);
  fireEvent.keyDown(handle, { key: "ArrowUp" });
  fireEvent.keyDown(handle, { key: "ArrowDown" });
  // 目标 360px，过渡到 580px 时下拉 100px，松手时仍高于最低档。
  vi.spyOn(panel, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, 0, 375, 580),
  );
  drag(0, 100);
  expect(change).not.toHaveBeenCalled();
  expect(panel).toBeInTheDocument();
  expect(panel.style.height).toBe("45%");
  drag(0, 310);
  expect(change).toHaveBeenCalledWith(false);
});

it("BottomSheet 受控关闭、退场隔离和打断退场", () => {
  const change = vi.fn();
  const sheet = (open: boolean, disableExitAnimation = false) => (
    <BottomSheet
      open={open}
      title="详情"
      onOpenChange={change}
      disableExitAnimation={disableExitAnimation}
      surface="glass"
    />
  );
  const { rerender } = render(sheet(true));
  const panel = screen.getByRole("dialog");
  expect(panel).toHaveAttribute("data-surface", "glass");
  fireEvent.keyDown(document, { key: "Escape" });
  expect(change).toHaveBeenCalledWith(false);
  expect(panel).toBeInTheDocument();
  rerender(sheet(false));
  expect(panel).toHaveAttribute("inert");
  rerender(sheet(false, true));
  expect(panel).not.toBeInTheDocument();
});

it("ActionSheet 分组、禁用项、独立取消与选择后关闭", async () => {
  const select = vi.fn();
  render(
    <ActionSheet
      title="操作"
      trigger={<button>展开</button>}
      disableExitAnimation
      groups={[
        {
          label: "分享",
          items: [{ label: "复制", onSelect: select, disabled: true }],
        },
        {
          items: [
            {
              label: "删除",
              icon: <svg />,
              destructive: true,
              onSelect: select,
            },
          ],
        },
      ]}
    />,
  );
  const trigger = screen.getByText("展开");
  fireEvent.click(trigger);
  expect(screen.getByRole("group", { name: "分享" })).toHaveTextContent("复制");
  const disabled = screen.getByText("复制");
  expect(disabled).toBeDisabled();
  fireEvent.click(disabled);
  expect(screen.getByText("删除")).toHaveFocus();
  fireEvent.click(screen.getByText("取消"));
  expect(select).not.toHaveBeenCalled();
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.click(trigger);
  fireEvent.click(screen.getByText("删除"));
  expect(select).toHaveBeenCalledOnce();
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("MobileTabBar 导航、角标、受控选中与材质", () => {
  const change = vi.fn();
  const tabs = (value: string) => (
    <MobileTabBar
      value={value}
      onValueChange={change}
      surface="frosted"
      items={[
        { value: "a", label: "首页", icon: "A" },
        { value: "b", label: "收件箱", badge: 2, icon: "B" },
      ]}
    />
  );
  const { rerender } = render(tabs("a"));
  const [a, b] = screen.getAllByRole("button");
  expect(screen.getByRole("navigation")).toHaveAttribute(
    "data-surface",
    "frosted",
  );
  expect(b).toHaveTextContent("2");
  fireEvent.click(b);
  expect(change).toHaveBeenCalledWith("b");
  expect(a).toHaveAttribute("aria-current", "page");
  rerender(tabs("b"));
  expect(b).toHaveAttribute("aria-current", "page");
  expect(a).not.toHaveAttribute("aria-current");
});

it("MobileTabBar 八项在 375px 容器中保留最小热区并可横向滚动", () => {
  const items = Array.from({ length: 8 }, (_, i) => ({
    value: String(i),
    label: "页面" + i,
    icon: "A",
  }));
  const tabs = (
    <div style={{ width: 375 }}>
      <MobileTabBar items={items} value="0" onValueChange={vi.fn()} />
    </div>
  );
  const { rerender } = render(
    <SwellMotionProvider>{tabs}</SwellMotionProvider>,
  );
  const nav = screen.getByRole("navigation");
  expect(nav).toHaveClass("swell:overflow-x-auto", "swell:scroll-smooth");
  const buttons = screen.getAllByRole("button");
  expect(buttons).toHaveLength(8);
  for (const button of buttons)
    expect(button).toHaveClass("swell:min-w-[44px]", "swell:min-h-[44px]");
  rerender(
    <SwellMotionProvider reducedMotion="always">{tabs}</SwellMotionProvider>,
  );
  expect(nav).not.toHaveClass("swell:scroll-smooth");
});

function Notify() {
  const { toast } = useToast();
  return (
    <button onClick={() => toast({ message: "已保存", duration: 0 })}>
      通知
    </button>
  );
}

it.each(["user", "always"] as const)(
  "Toast 短滑、纵滑和取消保留，横滑关闭，动效偏好 %s",
  async (reducedMotion) => {
    render(
      <SwellMotionProvider reducedMotion={reducedMotion}>
        <ToastProvider>
          <Notify />
          <Toaster />
        </ToastProvider>
      </SwellMotionProvider>,
    );
    fireEvent.click(screen.getByText("通知"));
    const toast = screen.getByRole("status").parentElement!;
    const drag = pointerTarget(toast);
    drag(20, 0);
    drag(80, 160);
    drag(-100, 0, true);
    expect(toast).toBeInTheDocument();
    drag(reducedMotion === "always" ? 100 : -100, 0);
    await waitFor(() => expect(toast).not.toBeInTheDocument());
  },
);

it("窄容器 Dock 保留按钮宽度，减弱动效时取消平滑滚动", () => {
  const dock = (
    <FloatingDock
      items={[
        { label: "首页", icon: "A" },
        { label: "收藏", icon: "B" },
      ]}
      className="swell:w-16"
    />
  );
  const { rerender } = render(
    <SwellMotionProvider>{dock}</SwellMotionProvider>,
  );
  const button = screen.getByRole("button", { name: "首页" });
  expect(button).toHaveClass("swell:shrink-0");
  expect(button.parentElement).toHaveClass(
    "swell:overflow-x-auto",
    "swell:scroll-smooth",
  );
  rerender(
    <SwellMotionProvider reducedMotion="always">{dock}</SwellMotionProvider>,
  );
  expect(button.parentElement).not.toHaveClass("swell:scroll-smooth");
});

it("Dock 窄屏滚动后保留键盘焦点项的提示，Esc 关闭后不重新弹出", async () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  render(
    <FloatingDock
      items={[
        { label: "探索", icon: "A" },
        { label: "收件箱", icon: "B" },
      ]}
    />,
  );
  const [first, last] = screen.getAllByRole("button");
  const track = last.parentElement!;
  vi.spyOn(track, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, 0, 68, 44),
  );
  vi.spyOn(last, "getBoundingClientRect").mockReturnValue(
    new DOMRect(24, 0, 44, 44),
  );
  fireEvent.keyDown(first, { key: "ArrowLeft" });
  await screen.findByRole("tooltip");
  fireEvent.scroll(track);
  expect(last).toHaveFocus();
  expect(last).toHaveAccessibleDescription("收件箱");
  fireEvent.keyDown(last, { key: "Escape" });
  fireEvent.scroll(track);
  expect(last).not.toHaveAttribute("aria-describedby");
});
