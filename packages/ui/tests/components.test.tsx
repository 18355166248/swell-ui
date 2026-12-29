import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  AnimatedTabs,
  BorderBeam,
  ClickSpark,
  Magnetic,
  NumberCounter,
  ShimmerButton,
  SpotlightCard,
  Button,
  Card,
  CopyButton,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Switch,
} from "../src/index.js";

describe("Button", () => {
  it("公开的 ShimmerButton 默认启用流光并透传按钮属性", () => {
    const click = vi.fn();
    const { rerender } = render(
      <ShimmerButton size="sm" onClick={click}>
        提交
      </ShimmerButton>,
    );
    const button = screen.getByRole("button", { name: "提交" });
    expect(button).toHaveClass("sw-shimmer", "swell:h-8");
    expect(button).toHaveAttribute("data-variant", "shimmer");
    fireEvent.click(button);
    expect(click).toHaveBeenCalledOnce();
    rerender(<ShimmerButton loading>提交</ShimmerButton>);
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });

  it("保留原生按钮语义并响应点击", () => {
    const click = vi.fn();
    render(<Button onClick={click}>保存</Button>);
    const button = screen.getByRole("button", { name: "保存" });
    expect(button).toHaveAttribute("type", "button");
    fireEvent.click(button);
    expect(click).toHaveBeenCalledOnce();
  });

  it("加载时保留内容占位，禁用重复点击，完成后显示勾选", () => {
    const click = vi.fn();
    const { rerender } = render(<Button onClick={click}>生成预览</Button>);
    const label = screen.getByText("生成预览");
    const button = screen.getByRole("button");
    fireEvent.click(button);
    rerender(
      <Button loading onClick={click}>
        生成预览
      </Button>,
    );
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("生成预览")).toBe(label);
    fireEvent.click(button);
    fireEvent.click(button);
    expect(click).toHaveBeenCalledOnce();
    rerender(
      <Button success onClick={click}>
        生成预览
      </Button>,
    );
    expect(button).toBeEnabled();
    expect(button).toHaveAttribute("data-status", "success");
    expect(screen.getByRole("status")).toHaveTextContent("已完成");
    expect(button.querySelector(".lucide-check")).toBeInTheDocument();
  });
});

describe("Switch", () => {
  it("通过关联标签切换，并发送新值", () => {
    const change = vi.fn();
    render(
      <>
        <label htmlFor="sync">同步</label>
        <Switch id="sync" onCheckedChange={change} />
      </>,
    );
    const control = screen.getByRole("switch", { name: "同步" });
    expect(control).not.toBeChecked();
    fireEvent.click(screen.getByText("同步"));
    expect(control).toBeChecked();
    expect(change).toHaveBeenCalledWith(true);
    fireEvent.click(control);
    expect(control).not.toBeChecked();
    expect(change).toHaveBeenLastCalledWith(false);
  });

  it("受控值以宿主为准，禁用时不回调", () => {
    const change = vi.fn();
    const { rerender } = render(
      <Switch checked aria-label="同步" onCheckedChange={change} />,
    );
    const control = screen.getByRole("switch");
    fireEvent.click(control);
    expect(change).toHaveBeenCalledWith(false);
    expect(control).toBeChecked();
    rerender(
      <Switch
        checked={false}
        disabled
        aria-label="同步"
        onCheckedChange={change}
      />,
    );
    expect(control).not.toBeChecked();
    fireEvent.click(control);
    expect(change).toHaveBeenCalledOnce();
  });
});

describe("CopyButton", () => {
  let original: PropertyDescriptor | undefined;
  beforeEach(() => {
    original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
  });
  afterEach(() => {
    vi.useRealTimers();
    if (original) Object.defineProperty(navigator, "clipboard", original);
    else Reflect.deleteProperty(navigator, "clipboard");
  });

  function clipboard(writeText?: (text: string) => Promise<void>) {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: writeText ? { writeText } : undefined,
    });
  }
  it("写入剪贴板后再回调，并按指定时间复位", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    clipboard(writeText);
    const copied = vi.fn();
    render(<CopyButton text="pnpm dev" resetDelayMs={120} onCopied={copied} />);
    fireEvent.click(screen.getByRole("button", { name: "复制" }));
    expect(writeText).toHaveBeenCalledWith("pnpm dev");
    expect(copied).not.toHaveBeenCalled();
    const button = await screen.findByRole("button", { name: "已复制" });
    expect(copied).toHaveBeenCalledWith("pnpm dev");
    expect(button).toHaveAttribute("data-status", "success");
    expect(button.querySelector(".lucide-check")).toBeInTheDocument();
    await waitFor(() => expect(button).toHaveAccessibleName("复制"));
  });
  it("拒绝访问剪贴板时允许重试，不误报成功", async () => {
    const error = new Error("denied");
    clipboard(vi.fn().mockRejectedValue(error));
    const copied = vi.fn();
    const fail = vi.fn();
    render(<CopyButton text="test" onCopied={copied} onCopyError={fail} />);
    fireEvent.click(screen.getByRole("button"));
    expect(
      await screen.findByRole("button", { name: /复制失败/ }),
    ).toBeEnabled();
    expect(fail).toHaveBeenCalledWith(error);
    expect(copied).not.toHaveBeenCalled();
  });

  it("剪贴板缺失时从最后一次同步失败重新计时，卸载时清理定时器", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    clipboard();
    const fail = vi.fn();
    const { unmount } = render(
      <CopyButton text="test" resetDelayMs={800} onCopyError={fail} />,
    );
    const button = screen.getByRole("button");
    fireEvent.click(button);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    fireEvent.click(button);
    expect(fail).toHaveBeenCalledTimes(2);
    act(() => {
      vi.advanceTimersByTime(799);
    });
    expect(button).toHaveAccessibleName(/复制失败/);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(button).toHaveAccessibleName("复制");
    fireEvent.click(button);
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("Dialog", () => {
  it.each(["关闭按钮", "Escape"])(
    "打开后通过%s关闭并恢复焦点",
    async (method) => {
      render(
        <Dialog>
          <DialogTrigger asChild>
            <Button>打开</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle>偏好设置</DialogTitle>
            <DialogDescription>调整动效</DialogDescription>
            <DialogClose asChild>
              <Button>关闭</Button>
            </DialogClose>
          </DialogContent>
        </Dialog>,
      );
      const trigger = screen.getByRole("button", { name: "打开" });
      expect(screen.queryByRole("dialog")).toBeNull();
      fireEvent.click(trigger);
      const dialog = await screen.findByRole("dialog", { name: "偏好设置" });
      expect(dialog).toHaveAccessibleDescription("调整动效");
      if (method === "Escape") fireEvent.keyDown(document, { key: "Escape" });
      else fireEvent.click(screen.getByRole("button", { name: "关闭" }));
      await waitFor(() => expect(dialog).not.toBeInTheDocument());
      await waitFor(() => expect(trigger).toHaveFocus());
    },
  );
});

it("默认 Card 使用组件库的主题底色", () => {
  render(<Card>默认卡片</Card>);
  const card = screen.getByText("默认卡片");
  expect(card).toHaveClass("swell:bg-sw-surface");
  expect(card).not.toHaveClass("bg-sw-surface");
});

it("Card 合并传入的布局样式，保留变体", () => {
  render(
    <Card variant="elevated" className="p-3">
      预览
    </Card>,
  );
  expect(screen.getByText("预览")).toHaveClass("p-3", "swell:shadow-sw-raised");
  expect(screen.getByText("预览")).not.toHaveClass("swell:p-5");
});

it("流光按钮保持原生点击语义，点击火花使用触发坐标并自动收回", async () => {
  const click = vi.fn();
  const { container } = render(
    <Magnetic>
      <ClickSpark>
        <Button variant="shimmer" onClick={click}>
          点亮
        </Button>
      </ClickSpark>
    </Magnetic>,
  );
  const button = screen.getByRole("button", { name: "点亮" });
  expect(button).toHaveClass("sw-shimmer");
  fireEvent.click(button, { detail: 1, clientX: 34, clientY: 15 });
  expect(click).toHaveBeenCalledOnce();
  const sparks = container.querySelector(".sw-sparks");
  expect(sparks).toHaveAttribute("aria-hidden", "true");
  expect(sparks).toHaveStyle({ left: "34px", top: "15px" });
  expect(sparks?.children).toHaveLength(10);
  await waitFor(() => expect(sparks).not.toBeInTheDocument());
});

it("子元素阻止默认行为时不播放火花", () => {
  const { container } = render(
    <ClickSpark>
      <Button onClick={(event) => event.preventDefault()}>取消</Button>
    </ClickSpark>,
  );
  fireEvent.click(screen.getByRole("button"));
  expect(container.querySelector(".sw-sparks")).toBeNull();
});

it("追光保留宿主指针事件，玻璃卡片和光束可叠加", () => {
  const move = vi.fn();
  const { container } = render(
    <SpotlightCard variant="glass" radius={155} onPointerMove={move}>
      <BorderBeam duration={7} />
      卡片
    </SpotlightCard>,
  );
  const card = screen.getByText("卡片");
  expect(card).toHaveClass(
    "sw-glass",
    "sw-spotlight",
    "swell:backdrop-blur-xl",
  );
  fireEvent(
    card,
    new MouseEvent("pointermove", { bubbles: true, clientX: 21, clientY: 45 }),
  );
  expect(move).toHaveBeenCalledOnce();
  expect(card.style.getPropertyValue("--sw-x")).toBe("21px");
  expect(card.style.getPropertyValue("--sw-y")).toBe("45px");
  expect(card.style.getPropertyValue("--sw-radius")).toBe("155px");
  expect(container.querySelector(".sw-beam>span")).toHaveStyle({
    animationDuration: "7s",
  });
});

it("分段选择支持点击和键盘循环，选中项由宿主控制", () => {
  const onValueChange = vi.fn();
  const props = {
    items: [
      { value: "one", label: "文章" },
      { value: "two", label: "图片" },
    ],
    onValueChange,
    "aria-label": "分类",
  };
  const { rerender } = render(<AnimatedTabs {...props} value="one" />);
  const first = screen.getByRole("button", { name: "文章" });
  const last = screen.getByRole("button", { name: "图片" });
  fireEvent.click(last);
  expect(onValueChange).toHaveBeenCalledWith("two");
  expect(first).toHaveAttribute("aria-pressed", "true");
  rerender(<AnimatedTabs {...props} value="two" />);
  expect(last).toHaveAttribute("aria-pressed", "true");
  fireEvent.keyDown(last, { key: "ArrowRight" });
  expect(onValueChange).toHaveBeenLastCalledWith("one");
  expect(first).toHaveFocus();
});

it.each([
  [0.5, { style: "percent" }, "50%"],
  [1248, { style: "currency", currency: "USD" }, "$1,248.00"],
] as const)(
  "数字 %s 使用指定格式、等宽数字并允许关闭动效",
  (value, format, expected) => {
    const { container } = render(
      <NumberCounter
        value={value}
        locales="en-US"
        format={format}
        reducedMotion
      />,
    );
    const counter = container.querySelector("number-flow-react");
    expect(counter).toHaveClass("swell:tabular-nums");
    expect(counter).toHaveProperty("animated", false);
    expect(counter).toHaveProperty("data.valueAsString", expected);
  },
);

it("磁吸只跟随鼠标，指针离开后恢复原位并解除监听", async () => {
  const { container, unmount } = render(
    <Magnetic>
      <Button>磁吸</Button>
    </Magnetic>,
  );
  const root = container.firstElementChild as HTMLElement;
  const content = root.firstElementChild as HTMLElement;
  const bounds = vi
    .spyOn(root, "getBoundingClientRect")
    .mockReturnValue(new DOMRect(10, 10, 80, 40));
  function move(pointerType: string) {
    const event = new MouseEvent("pointermove", { clientX: 85, clientY: 30 });
    Object.defineProperty(event, "pointerType", { value: pointerType });
    fireEvent(window, event);
  }
  move("touch");
  expect(bounds).not.toHaveBeenCalled();
  move("mouse");
  await waitFor(() => expect(content.style.transform).toContain("translateX"));
  fireEvent(document, new Event("pointerleave"));
  await waitFor(() => expect(content.style.transform).toBe("none"));
  unmount();
  bounds.mockClear();
  move("mouse");
  expect(bounds).not.toHaveBeenCalled();
});

it.each(["fa-IR", "zh-CN-u-nu-hanidec"])(
  "%s 的非拉丁数字保留本地文本、前后缀与宿主样式，指定 latn 后恢复滚动",
  (locales) => {
    const format = { minimumFractionDigits: 2 };
    const { container, rerender } = render(
      <NumberCounter
        value={1234.5}
        locales={locales}
        format={format}
        className="amount"
        aria-label="金额"
        prefix="["
        suffix="]"
      />,
    );
    const counter = screen.getByLabelText("金额");
    expect(counter).toHaveClass("swell:tabular-nums", "amount");
    expect(counter.textContent).toBe(
      `[${new Intl.NumberFormat(locales, format).format(1234.5)}]`,
    );
    expect(container.querySelector("number-flow-react")).toBeNull();
    rerender(
      <NumberCounter
        value={1234.5}
        locales={locales}
        format={{ ...format, numberingSystem: "latn" }}
      />,
    );
    expect(container.querySelector("number-flow-react")).toBeInTheDocument();
  },
);

it("不重挂组件即可停止磁吸和火花，关闭减弱动效后恢复", async () => {
  const preference = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal("matchMedia", () => preference);
  try {
    const { container } = render(
      <Magnetic>
        <ClickSpark>
          <button>试用</button>
        </ClickSpark>
      </Magnetic>,
    );
    const root = container.firstElementChild as HTMLElement;
    const content = root.firstElementChild as HTMLElement;
    const button = screen.getByRole("button");
    const bounds = vi
      .spyOn(root, "getBoundingClientRect")
      .mockReturnValue(new DOMRect(0, 0, 100, 50));
    const move = () =>
      fireEvent(
        window,
        Object.assign(
          new MouseEvent("pointermove", { clientX: 90, clientY: 30 }),
          { pointerType: "mouse" },
        ),
      );
    move();
    await waitFor(() =>
      expect(content.style.transform).toContain("translateX"),
    );
    preference.matches = true;
    act(() => {
      preference.dispatchEvent(new Event("change"));
    });
    await waitFor(() => expect(content.style.transform).toBe("none"));
    bounds.mockClear();
    move();
    fireEvent.click(button);
    expect(bounds).not.toHaveBeenCalled();
    expect(container.querySelector(".sw-sparks")).toBeNull();
    preference.matches = false;
    act(() => {
      preference.dispatchEvent(new Event("change"));
    });
    move();
    fireEvent.click(button);
    expect(bounds).toHaveBeenCalled();
    expect(container.querySelector(".sw-sparks")).toBeInTheDocument();
  } finally {
    vi.unstubAllGlobals();
  }
});
