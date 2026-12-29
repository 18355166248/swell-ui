import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { createRef } from "react";
import { afterEach, expect, it, vi } from "vitest";
import {
  AnimatedBeam,
  BackgroundBeams,
  DynamicIsland,
  FloatingDock,
  LayoutTextFlip,
  MorphingDialog,
  MorphingDialogTrigger,
  MorphingDialogContainer,
  MorphingDialogContent,
  MorphingDialogTitle,
  MorphingDialogDescription,
  MorphingDialogClose,
  TextScramble,
  TiltCard3D,
  TiltCard3DItem,
  TracingBeam,
} from "../src/index.js";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function motionPreference() {
  const media = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal("matchMedia", () => media);
  return (matches: boolean) =>
    act(() => {
      media.matches = matches;
      media.dispatchEvent(new Event("change"));
    });
}

it("Dock 支持首尾循环、键盘提示和独立点击回调", async () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  const click = vi.fn();
  render(
    <FloatingDock
      surface="frosted"
      items={[
        { label: "书架", icon: "A" },
        { label: "收听", icon: "B", onClick: click },
      ]}
    />,
  );
  expect(screen.getByRole("group")).toHaveAttribute("data-surface", "frosted");
  const [first, last] = screen.getAllByRole("button");
  fireEvent.keyDown(first, { key: "ArrowLeft" });
  expect(last).toHaveFocus();
  expect(await screen.findByRole("tooltip")).toHaveTextContent("收听");
  fireEvent.click(last);
  expect(click).toHaveBeenCalledOnce();
  fireEvent.keyDown(last, { key: "ArrowRight" });
  expect(first).toHaveFocus();
});

it("Dock 减弱动效期间移动光标，恢复时不会沿用旧图标的缩放", async () => {
  const reduce = motionPreference();
  render(
    <FloatingDock
      items={[
        { label: "左", icon: "A" },
        { label: "右", icon: "B" },
      ]}
    />,
  );
  const [left, right] = screen.getAllByRole("button");
  vi.spyOn(left, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, 0, 40, 40),
  );
  vi.spyOn(right, "getBoundingClientRect").mockReturnValue(
    new DOMRect(100, 0, 40, 40),
  );
  const icon = left.querySelector("span")!;
  const move = (clientX: number) =>
    fireEvent(
      screen.getByRole("group"),
      new MouseEvent("pointermove", { bubbles: true, clientX }),
    );
  move(20);
  await waitFor(() => expect(icon.style.transform).toContain("scale(1.46)"));
  reduce(true);
  move(120);
  await waitFor(() =>
    expect(icon.style.transform).not.toMatch(/scale|translate/),
  );
  reduce(false);
  await act(async () => {
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
  });
  expect(icon.style.transform).not.toMatch(/scale|translate/);
  move(120);
  await waitFor(() =>
    expect(right.querySelector("span")!.style.transform).toContain(
      "scale(1.46)",
    ),
  );
});

it("灵动岛在多状态模式下只请求受控变更，非受控模式从指定状态循环", () => {
  const states = [
    { value: "idle", content: "等待" },
    { value: "play", content: "播放" },
    { value: "end", content: "结束" },
  ];
  const change = vi.fn();
  const { rerender } = render(
    <DynamicIsland states={states} state="play" onStateChange={change} />,
  );
  const button = screen.getByRole("button");
  fireEvent.click(button);
  expect(change).toHaveBeenCalledWith("end");
  expect(button).toHaveAttribute("data-state", "play");
  rerender(<DynamicIsland states={states} state="end" />);
  expect(button).toHaveAttribute("data-state", "end");
  rerender(
    <DynamicIsland key="uncontrolled" states={states} defaultState="end" />,
  );
  fireEvent.click(screen.getByRole("button"));
  expect(screen.getByRole("button")).toHaveAttribute("data-state", "idle");
});

it("灵动岛兼容展开模式，切换系统动效时保留展开状态", () => {
  const reduce = motionPreference();
  const change = vi.fn();
  const { rerender } = render(
    <DynamicIsland expandedContent="详情" onExpandedChange={change}>
      摘要
    </DynamicIsland>,
  );
  const button = screen.getByRole("button");
  fireEvent.click(button);
  expect(change).toHaveBeenCalledWith(true);
  reduce(true);
  expect(button).toHaveAttribute("aria-expanded", "true");
  expect(button).toHaveTextContent(/^详情$/);
  rerender(
    <DynamicIsland expanded={false} expandedContent="详情">
      摘要
    </DynamicIsland>,
  );
  fireEvent.click(button);
  expect(button).toHaveAttribute("aria-expanded", "false");
});

it("灵动岛长数字在普通与减弱动效下均允许收缩和任意位置换行", () => {
  const reduce = motionPreference();
  const digits = "1234567890".repeat(8);
  render(
    <div style={{ width: 160 }}>
      <DynamicIsland expandedContent="详情">{digits}</DynamicIsland>
    </div>,
  );
  for (const reduced of [false, true]) {
    reduce(reduced);
    expect(screen.getByText(digits)).toHaveClass(
      "swell:min-w-0",
      "swell:[overflow-wrap:anywhere]",
    );
  }
});

it("卡片详情移入焦点、退出时隔离事件，快速重开恢复焦点", async () => {
  // JSDOM 没有布局；为共享元素投影提供实际的起止矩形。
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    function (this: HTMLElement) {
      return this.getAttribute("role") === "dialog"
        ? new DOMRect(300, 200, 440, 320)
        : new DOMRect(40, 50, 150, 90);
    },
  );
  const submit = vi.fn();
  render(
    <MorphingDialog>
      <MorphingDialogTrigger>查看</MorphingDialogTrigger>
      <MorphingDialogContainer>
        <MorphingDialogContent>
          <MorphingDialogTitle>标题</MorphingDialogTitle>
          <MorphingDialogDescription>描述</MorphingDialogDescription>
          <button onClick={submit}>确认</button>
          <MorphingDialogClose>返回</MorphingDialogClose>
        </MorphingDialogContent>
      </MorphingDialogContainer>
    </MorphingDialog>,
  );
  const trigger = screen.getByRole("button");
  fireEvent.click(trigger);
  const panel = await screen.findByRole("dialog", { name: "标题" });
  const confirm = screen.getByText("确认");
  await waitFor(() => expect(confirm).toHaveFocus());
  fireEvent.keyDown(confirm, { key: "Escape" });
  expect(panel).toHaveAttribute("inert");
  expect(trigger).toHaveFocus();
  fireEvent.click(confirm);
  expect(submit).not.toHaveBeenCalled();
  fireEvent.click(trigger);
  expect(screen.getByRole("dialog")).toBe(panel);
  expect(panel).not.toHaveAttribute("inert");
  expect(panel.contains(document.activeElement)).toBe(true);
  fireEvent.click(screen.getByText("返回"));
  await waitFor(() => expect(panel).not.toBeInTheDocument());
  expect(trigger).toHaveFocus();
});

it("连线居中，尺寸变化重新测量，减弱动效仅保留静态路径，卸载停止观察", async () => {
  const reduce = motionPreference();
  let measure!: () => void;
  const disconnect = vi.fn();
  const observe = vi.fn();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        measure = callback;
      }
      observe = observe;
      disconnect = disconnect;
    },
  );
  const containerRef = createRef<HTMLDivElement>();
  const fromRef = createRef<HTMLSpanElement>();
  const toRef = createRef<HTMLSpanElement>();
  const { container, unmount } = render(
    <div ref={containerRef}>
      <span ref={fromRef} />
      <span ref={toRef} />
      <AnimatedBeam
        {...{ containerRef, fromRef, toRef }}
        direction="both"
        curvature={20}
      />
    </div>,
  );
  expect(observe).toHaveBeenCalledTimes(3);
  vi.spyOn(containerRef.current!, "getBoundingClientRect").mockReturnValue(
    new DOMRect(10, 20, 200, 100),
  );
  vi.spyOn(fromRef.current!, "getBoundingClientRect").mockReturnValue(
    new DOMRect(20, 30, 20, 20),
  );
  vi.spyOn(toRef.current!, "getBoundingClientRect").mockReturnValue(
    new DOMRect(150, 40, 40, 40),
  );
  measure();
  await nextBeamFrame();
  expect(container.querySelector("path")).toHaveAttribute(
    "d",
    "M 20 20 Q 90 10 160 40",
  );
  expect(container.querySelectorAll("g")).toHaveLength(2);
  reduce(true);
  expect(container.querySelectorAll("path")).toHaveLength(1);
  expect(container.querySelector("animate")).toBeNull();
  reduce(false);
  expect(container.querySelector("animate")).toBeInTheDocument();
  unmount();
  expect(disconnect).toHaveBeenCalled();
});

function renderMovingBeam(initialKey: string | null) {
  const observed = new Set<Element>();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe(node: Element) {
        observed.add(node);
      }
      unobserve(node: Element) {
        observed.delete(node);
      }
      disconnect() {
        observed.clear();
      }
    },
  );
  const containerRef = createRef<HTMLDivElement>();
  const fromRef = createRef<HTMLSpanElement>();
  const toRef = createRef<HTMLSpanElement>();
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    function (this: HTMLElement) {
      const left = this.classList.contains("near")
        ? 70
        : parseFloat(this.style.left) || 0;
      return new DOMRect(left, 0, 10, 10);
    },
  );
  function example(key: string | null, left = 140) {
    return (
      <div ref={containerRef}>
        <AnimatedBeam
          containerRef={containerRef}
          fromRef={fromRef}
          toRef={toRef}
          curvature={0}
        />
        <span ref={fromRef} />
        {key && <span key={key} ref={toRef} style={{ left }} />}
      </div>
    );
  }
  const { container, rerender, unmount } = render(example(initialKey));
  return {
    observed,
    toRef,
    update: (key: string | null, left?: number) => rerender(example(key, left)),
    path: () => container.querySelector("path")?.getAttribute("d"),
    unmount,
  };
}

// 先让 MutationObserver 收到本次 DOM 变更，再等合帧测量提交。
async function nextBeamFrame() {
  await act(async () => {
    await Promise.resolve();
    await new Promise(requestAnimationFrame);
  });
}

it("端点延迟挂载后出现连线，移除时清空路径并解除观察", async () => {
  const beam = renderMovingBeam(null);
  expect(beam.path()).toBeUndefined();
  beam.update("late");
  await nextBeamFrame();
  expect(beam.path()).toBe("M 5 5 Q 75 5 145 5");
  const node = beam.toRef.current!;
  expect(beam.observed.has(node)).toBe(true);
  beam.update(null);
  await nextBeamFrame();
  expect(beam.path()).toBeUndefined();
  expect(beam.observed.has(node)).toBe(false);
});

it("同一 ref 换节点后只观察新端点并重新测量", async () => {
  const beam = renderMovingBeam("first");
  const old = beam.toRef.current!;
  beam.update("second", 70);
  await nextBeamFrame();
  expect(beam.path()).toBe("M 5 5 Q 40 5 75 5");
  expect(beam.observed.has(old)).toBe(false);
  expect(beam.observed.has(beam.toRef.current!)).toBe(true);
});

it("等尺寸端点通过 style 和 class 移位时更新路径，卸载取消待测帧", async () => {
  const beam = renderMovingBeam("same");
  const node = beam.toRef.current!;
  expect(beam.path()).toBe("M 5 5 Q 75 5 145 5");
  const measure = vi.fn(node.getBoundingClientRect.bind(node));
  node.getBoundingClientRect = measure;
  node.style.left = "90px";
  await Promise.resolve();
  node.style.left = "100px";
  await nextBeamFrame();
  expect(beam.path()).toBe("M 5 5 Q 55 5 105 5");
  expect(measure).toHaveBeenCalledOnce();
  node.className = "near";
  await nextBeamFrame();
  expect(beam.path()).toBe("M 5 5 Q 40 5 75 5");
  const cancel = vi.spyOn(window, "cancelAnimationFrame");
  const disconnect = vi.spyOn(MutationObserver.prototype, "disconnect");
  node.className = "";
  await Promise.resolve();
  beam.unmount();
  expect(cancel).toHaveBeenCalledOnce();
  expect(disconnect).toHaveBeenCalled();
  expect(beam.observed.size).toBe(0);
});

it.each(["transitionend", "transitioncancel", "animationend"])(
  "%s 后按端点最终位置重测，卸载时解除监听",
  async (type) => {
    const beam = renderMovingBeam("same");
    const node = beam.toRef.current!;
    const root = node.parentElement!;
    // JSDOM 不执行 CSS 时间线，模拟样式变更帧仍在起点、结束时才到达新位置。
    node.style.transform = "translateX(-70px)";
    await nextBeamFrame();
    expect(beam.path()).toBe("M 5 5 Q 75 5 145 5");
    node.getBoundingClientRect = () => new DOMRect(70, 0, 10, 10);
    fireEvent(node, new Event(type, { bubbles: true }));
    await nextBeamFrame();
    expect(beam.path()).toBe("M 5 5 Q 40 5 75 5");

    beam.unmount();
    const request = vi.spyOn(window, "requestAnimationFrame");
    root.dispatchEvent(new Event(type));
    expect(request).not.toHaveBeenCalled();
  },
);

it("切换偏好时，背景、滚动节点与透视卡片同时恢复静态", async () => {
  const reduce = motionPreference();
  const { container } = render(
    <TracingBeam>
      <BackgroundBeams count={3} />
      <TiltCard3D surface="glass">
        <TiltCard3DItem>层</TiltCard3DItem>
      </TiltCard3D>
    </TracingBeam>,
  );
  const card = container.querySelector<HTMLElement>('[data-surface="glass"]')!;
  const node = container.querySelector<HTMLElement>(
    '[aria-hidden="true"] > div:last-child',
  )!;
  const root = container.firstElementChild!;
  vi.spyOn(root, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, innerHeight / 2 - 100, 300, 400),
  );
  fireEvent.scroll(window);
  await waitFor(() => expect(node.style.top).toBe("25%"));
  expect(card.parentElement!.style.perspective).toBe("850px");
  expect(container.querySelectorAll("animate")).toHaveLength(3);
  reduce(true);
  expect(card.parentElement!.style.perspective).toBe("");
  expect(card.querySelector('[aria-hidden="true"]')).toBeNull();
  expect(container.querySelector("animate")).toBeNull();
  await waitFor(() => expect(node.style.top).toBe("100%"));
  reduce(false);
  await waitFor(() => expect(node.style.top).toBe("25%"));
});

it("文本解码保留空白、支持重播，切换动效与卸载会清除定时器", () => {
  vi.useFakeTimers();
  const reduce = motionPreference();
  const example = (key: number) => (
    <TextScramble replayKey={key} characters="#">
      A 文
    </TextScramble>
  );
  const { container, rerender, unmount } = render(example(0));
  const frame = container.querySelector('[aria-hidden="true"]')!;
  expect(frame).toHaveTextContent("# #");
  act(() => vi.advanceTimersByTime(450));
  expect(frame).toHaveTextContent("A #");
  act(() => vi.advanceTimersByTime(500));
  expect(frame).toHaveTextContent("A 文");
  rerender(example(1));
  expect(frame).toHaveTextContent("# #");
  reduce(true);
  expect(frame).toHaveTextContent("A 文");
  expect(vi.getTimerCount()).toBe(0);
  reduce(false);
  expect(vi.getTimerCount()).toBe(1);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});

it("关键词轮播响应减弱动效，缩短或清空数组时无越界内容", () => {
  vi.useFakeTimers();
  const reduce = motionPreference();
  const { rerender, container } = render(
    <LayoutTextFlip words={["一", "第二"]} interval={500} />,
  );
  act(() => vi.advanceTimersByTime(500));
  expect(screen.getByText("第二")).toBeInTheDocument();
  reduce(true);
  act(() => vi.advanceTimersByTime(500));
  expect(container).toHaveTextContent(/^第二$/);
  rerender(<LayoutTextFlip words={["新"]} />);
  expect(container).toHaveTextContent(/^新$/);
  rerender(<LayoutTextFlip words={[]} />);
  expect(container).toBeEmptyDOMElement();
});
