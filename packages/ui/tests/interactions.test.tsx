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

it("连线居中，尺寸变化重新测量，减弱动效仅保留静态路径，卸载停止观察", () => {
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
  act(() => measure());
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
