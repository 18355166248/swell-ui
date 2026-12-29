import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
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
} from "../src";

describe("Button", () => {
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
