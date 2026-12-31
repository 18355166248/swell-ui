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
      pointerId: number;
      constructor(
        type: string,
        init: PointerEventInit & { timeStamp?: number },
      ) {
        super(type, init);
        this.pointerId = init.pointerId ?? 1;
        Object.defineProperty(this, "timeStamp", {
          value: init.timeStamp ?? 1000,
        });
      }
    },
  );
  element.setPointerCapture = vi.fn();
  return (
    dx: number,
    dy: number,
    cancel = false,
    duration = 300,
    x = 0,
    y = 0,
  ) => {
    // 真实触摸事件对每个坐标独立使用单精度，不能直接用整数位移模拟 DPR 3。
    const sample = (t: number) => ({
      clientX: Math.fround(x + dx * t),
      clientY: Math.fround(y + dy * t),
      timeStamp: 1000 + duration * t,
    });
    fireEvent.pointerDown(element, sample(0));
    fireEvent.pointerMove(element, sample(1));
    if (cancel) fireEvent.pointerCancel(element);
    else fireEvent.pointerUp(element, sample(1));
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
  drag(0, 310, false, 800);
  expect(change).toHaveBeenCalledWith(false);
});

function gestureSheet(reduced = false, snapPoints = [0.25, 0.5, 0.75]) {
  render(
    <SwellMotionProvider reducedMotion={reduced ? "always" : "never"}>
      <BottomSheet
        defaultOpen
        title="轻划"
        snapPoints={snapPoints}
        disableExitAnimation
      />
    </SwellMotionProvider>,
  );
  const panel = screen.getByRole("dialog");
  const handle = screen.getByRole("button", { name: "调整面板高度" });
  vi.spyOn(
    panel.previousElementSibling!,
    "getBoundingClientRect",
  ).mockReturnValue(new DOMRect(0, 0, 375, 800));
  vi.spyOn(panel, "getBoundingClientRect").mockImplementation(
    () => new DOMRect(0, 0, 375, parseFloat(panel.style.height) * 8),
  );
  return { panel, handle, drag: pointerTarget(handle) };
}

it.each([581, 603, 360.1])(
  "BottomSheet 从 85% 回落至 45% 途中在 %spx 下快划，落稳后再次快划才关闭",
  (start) => {
    const { panel, handle, drag } = gestureSheet(false, [0.45, 0.85]);
    fireEvent.keyDown(handle, { key: "ArrowUp" });
    expect(panel.style.height).toBe("85%");
    fireEvent.keyDown(handle, { key: "ArrowDown" });
    expect(panel.style.height).toBe("45%");
    // 样式已切到目标值，按下时读到的实际高度仍在过渡中。
    vi.mocked(panel.getBoundingClientRect)
      .mockReturnValueOnce(new DOMRect(0, 0, 375, start))
      .mockReturnValueOnce(new DOMRect(0, 0, 375, 360.01));
    drag(0, 36, false, 40);
    expect(panel).toBeInTheDocument();
    expect(panel.style.height).toBe("45%");
    drag(0, 36, false, 40);
    expect(panel).not.toBeInTheDocument();
  },
);

it("BottomSheet 轻划只切相邻档，最低档快划关闭，严格区分 24px 和 450px/s", () => {
  const { panel, drag, handle } = gestureSheet();
  drag(0, 24, false, 20);
  drag(0, 45, false, 100);
  expect(panel).toBeInTheDocument();
  drag(0, -30, false, 40);
  fireEvent.click(handle, { detail: 1 });
  expect(panel.style.height).toBe("50%");
  drag(0, -30, false, 40);
  expect(panel.style.height).toBe("75%");
  drag(0, 30, false, 40);
  expect(panel.style.height).toBe("50%");
  drag(0, 30, false, 40);
  expect(panel.style.height).toBe("25%");
  drag(0, 30, false, 40);
  expect(panel).not.toBeInTheDocument();
});

it.each(["上", "下"])(
  "BottomSheet 密集三档向%s快划即使越界也只切一档",
  (direction) => {
    const { panel, handle, drag } = gestureSheet(false, [0.45, 0.48, 0.51]);
    if (direction === "上") {
      drag(0, -49, false, 55);
    } else {
      fireEvent.keyDown(handle, { key: "ArrowUp" });
      fireEvent.keyDown(handle, { key: "ArrowUp" });
      expect(panel.style.height).toBe("51%");
      drag(0, 129, false, 135);
    }
    expect(panel).toBeInTheDocument();
    expect(panel.style.height).toBe("48%");
  },
);

it("BottomSheet DPR 3 分数起点慢拖 80px 保留，超过 80px 关闭", () => {
  const { panel, drag } = gestureSheet();
  drag(0, 80, false, 300, 0, 462 + 2 / 3);
  expect(panel).toBeInTheDocument();
  drag(0, 80 + 1 / 3, false, 300, 0, 462 + 2 / 3);
  expect(panel).not.toBeInTheDocument();
});

it("BottomSheet DPR 3 分数起点快划严格超过 24px 才切档或关闭", () => {
  const { panel, drag } = gestureSheet();
  drag(0, 24, false, 30, 0, 500 + 2 / 3);
  expect(panel).toBeInTheDocument();
  drag(0, -24, false, 30, 0, 139 + 2 / 3);
  expect(panel.style.height).toBe("25%");
  drag(0, -24 - 1 / 3, false, 30, 0, 139 + 2 / 3);
  expect(panel.style.height).toBe("50%");
});

it("BottomSheet 只按末段速度判定，停住后松手不触发快划", () => {
  const { panel, handle } = gestureSheet();
  fireEvent.pointerDown(handle);
  fireEvent.pointerMove(handle, { clientY: 40, timeStamp: 1040 });
  fireEvent.pointerUp(handle, { clientY: 40, timeStamp: 1240 });
  expect(panel).toBeInTheDocument();
  fireEvent.pointerDown(handle);
  fireEvent.pointerMove(handle, { clientY: -4, timeStamp: 1300 });
  fireEvent.pointerMove(handle, { clientY: -35, timeStamp: 1330 });
  fireEvent.pointerUp(handle, { clientY: -35, timeStamp: 1340 });
  expect(panel.style.height).toBe("50%");
});

it.each([false, true])(
  "BottomSheet 越界阻尼和最高档回弹，减弱动效 %s",
  (reduced) => {
    const { panel, handle } = gestureSheet(reduced);
    fireEvent.keyDown(handle, { key: "ArrowUp" });
    fireEvent.keyDown(handle, { key: "ArrowUp" });
    fireEvent.pointerDown(handle);
    fireEvent.pointerMove(handle, { clientY: -120, timeStamp: 1040 });
    expect(panel.style.height).toBe(reduced ? "600px" : "660px");
    fireEvent.pointerMove(handle, { clientY: -240, timeStamp: 1050 });
    expect(panel.style.height).toBe(reduced ? "600px" : "680px");
    fireEvent.pointerUp(handle, { clientY: -240, timeStamp: 1060 });
    expect(panel.style.height).toBe("75%");
    expect(panel.style.transition).toContain(reduced ? "none" : "linear(");
  },
);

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

function gestureToast() {
  render(
    <ToastProvider>
      <Notify />
      <Toaster />
    </ToastProvider>,
  );
  fireEvent.click(screen.getByText("通知"));
  const toast = screen.getByRole("status").parentElement!;
  return { toast, drag: pointerTarget(toast) };
}

it.each([-1, 1])("Toast 慢拖 59px 保留、60px 关闭，方向 %i", async (sign) => {
  const { toast, drag } = gestureToast();
  drag(sign * 59, 0);
  expect(toast.style.translate).toBe("0px");
  drag(sign * 60, 0);
  await waitFor(() => expect(toast).not.toBeInTheDocument());
});

it.each([-1, 1])(
  "Toast 轻划严格超过 20px 和 500px/s 才关闭，方向 %i",
  async (sign) => {
    const { toast, drag } = gestureToast();
    drag(sign * 20, 0, false, 20);
    drag(sign * 30, 0, false, 60);
    drag(sign * 30, 40, false, 30);
    expect(toast.style.translate).toBe("0px");
    drag(sign * 30, 0, false, 40);
    await waitFor(() => expect(toast).not.toBeInTheDocument());
  },
);

it("Toast DPR 3 分数起点慢拖 60px 即关闭", async () => {
  const { toast, drag } = gestureToast();
  drag(-60 + 1 / 3, 0, false, 300, 150 + 1 / 3);
  expect(toast.style.translate).toBe("0px");
  drag(-60, 0, false, 300, 150 + 1 / 3);
  await waitFor(() => expect(toast).not.toBeInTheDocument());
});

it("Toast DPR 3 分数起点快划严格超过 20px 才关闭", async () => {
  const { toast, drag } = gestureToast();
  drag(-20, 0, false, 30, 139 + 2 / 3);
  expect(toast.style.translate).toBe("0px");
  drag(-20 - 1 / 3, 0, false, 30, 139 + 2 / 3);
  await waitFor(() => expect(toast).not.toBeInTheDocument());
});

it("Toast 松手前快速反向甩动，按释放速度的绝对值判定", async () => {
  const { toast } = gestureToast();
  fireEvent.pointerDown(toast);
  fireEvent.pointerMove(toast, { clientX: 55, timeStamp: 1300 });
  fireEvent.pointerMove(toast, { clientX: 30, timeStamp: 1330 });
  fireEvent.pointerUp(toast, { clientX: 30, timeStamp: 1340 });
  await waitFor(() => expect(toast).not.toBeInTheDocument());
});

it("Toast 忽略第二指，反向拖过起点有阻尼，停住后短滑回弹", () => {
  const { toast } = gestureToast();
  fireEvent.pointerDown(toast);
  fireEvent.pointerMove(toast, { clientX: 25, timeStamp: 1020 });
  fireEvent.pointerDown(toast, { pointerId: 2 });
  fireEvent.pointerMove(toast, { clientX: 100, pointerId: 2, timeStamp: 1030 });
  fireEvent.pointerUp(toast, { clientX: 100, pointerId: 2, timeStamp: 1040 });
  expect(toast.style.translate).toBe("25px");
  fireEvent.pointerMove(toast, { clientX: -40, timeStamp: 1060 });
  expect(toast.style.translate).toBe("-30px");
  fireEvent.pointerUp(toast, { clientX: -40, timeStamp: 1260 });
  expect(toast.style.translate).toBe("0px");
});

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
