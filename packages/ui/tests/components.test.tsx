import { createRef } from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fillLensMap } from "../src/components/GlassRefraction.js";
import {
  Checkbox,
  Label,
  DialogFooter,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectSeparator,
  SelectItem,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuGroup,
  DropdownMenuSeparator,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuLabel,
  ContextMenuGroup,
  ContextMenuSeparator,
  ContextMenuItem,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuSubContent,
  AnimatedTabs,
  SwellMotionProvider,
  Input,
  Select,
  ToastProvider,
  Toaster,
  useToast,
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  DrawerClose,
  Progress,
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  BlurText,
  ShinyText,
  RippleButton,
  BorderBeam,
  ClickSpark,
  Magnetic,
  NumberCounter,
  ShimmerButton,
  SpotlightCard,
  Button,
  ButtonGroup,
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
  it.each([
    ["xs", "swell:h-6"],
    ["icon-xs", "swell:size-6"],
    ["icon-sm", "swell:size-8"],
    ["icon-lg", "swell:size-12"],
  ] as const)("渲染 %s 尺寸并保留两组变体别名", (size, expected) => {
    const { rerender } = render(
      <Button size={size} variant="default">
        保存
      </Button>,
    );
    const button = screen.getByRole("button");
    expect(button).toHaveClass(expected);
    const classes = button.className;
    rerender(
      <Button size={size} variant="primary">
        保存
      </Button>,
    );
    expect(button.className).toEqual(classes);
    rerender(
      <Button size={size} variant="destructive">
        删除
      </Button>,
    );
    const destructive = button.className;
    expect(button).toHaveClass("swell:bg-sw-danger");
    rerender(
      <Button size={size} variant="danger">
        删除
      </Button>,
    );
    expect(button.className).toEqual(destructive);
  });

  it("asChild 合并链接的 ref、事件和样式，加载时禁止激活", () => {
    const outer = createRef<HTMLAnchorElement>();
    const inner = createRef<HTMLAnchorElement>();
    const onClick = vi.fn();
    const childClick = vi.fn();
    const example = (loading = false) => (
      <Button
        asChild
        ref={outer}
        variant="link"
        loading={loading}
        onClick={onClick}
      >
        <a ref={inner} href="#notes" className="note-link" onClick={childClick}>
          笔记
        </a>
      </Button>
    );
    const { rerender } = render(example());
    const link = screen.getByRole("link", { name: "笔记" });
    expect(screen.queryByRole("button")).toBeNull();
    expect(outer.current).toBe(link);
    expect(inner.current).toBe(link);
    expect(link).not.toHaveAttribute("type");
    expect(link).toHaveClass("note-link", "swell:text-sw-accent");
    fireEvent.click(link);
    expect(childClick).toHaveBeenCalledOnce();
    expect(onClick).toHaveBeenCalledOnce();
    rerender(example(true));
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(fireEvent.click(link)).toBe(false);
    expect(childClick).toHaveBeenCalledOnce();
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("液态玻璃插槽保留链接和前置图标，加载时拦截激活并允许 Tab 导航", () => {
    const ref = createRef<HTMLAnchorElement>();
    const navigate = vi.fn();
    const example = (loading: boolean) => (
      <Button
        asChild
        ref={ref}
        startIcon={<svg data-testid="start" />}
        material="liquid"
        loading={loading}
        onKeyDownCapture={navigate}
      >
        <a href="#notes">笔记</a>
      </Button>
    );
    const { rerender } = render(example(false));
    const link = screen.getByRole("link", { name: "笔记" });
    expect(ref.current).toBe(link);
    expect(link.querySelector(".sw-glass-light")).toBeInTheDocument();
    expect(link.querySelector("[data-sw-lens-fallback]")).toBeInTheDocument();
    expect(screen.getByTestId("start")).toBeInTheDocument();
    rerender(example(true));
    expect(ref.current).toBe(link);
    expect(screen.queryByTestId("start")).toBeNull();
    expect(link.querySelector(".sw-button-label")).toHaveTextContent("笔记");
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(fireEvent.click(link)).toBe(false);
    expect(fireEvent.keyDown(link, { key: "Enter" })).toBe(false);
    expect(fireEvent.keyDown(link, { key: "Tab", shiftKey: true })).toBe(true);
    expect(navigate).toHaveBeenCalledOnce();
  });

  it("CTA 在所有纯图标尺寸都不追加箭头", () => {
    const { rerender } = render(<Button variant="cta">下一步</Button>);
    const button = screen.getByRole("button");
    expect(button.querySelector(".sw-cta-arrow")).toBeInTheDocument();
    for (const size of ["icon", "icon-xs", "icon-sm", "icon-lg"] as const) {
      rerender(
        <Button variant="cta" size={size} aria-label="下一步">
          <svg />
        </Button>,
      );
      expect(button.querySelector(".sw-cta-arrow")).toBeNull();
    }
  });

  it("显式材质优先于旧版玻璃写法，默认材质保留原样式", () => {
    const { rerender } = render(
      <Button variant="glass" refraction>
        播放
      </Button>,
    );
    const button = screen.getByRole("button", { name: "播放" });
    expect(button).toHaveAttribute("data-material", "liquid");
    for (const material of ["frosted", "glass", "default"] as const) {
      rerender(
        <Button variant="glass" refraction material={material}>
          播放
        </Button>,
      );
      expect(button).toHaveAttribute("data-material", material);
      expect(button).not.toHaveAttribute("material");
      expect(button.querySelector("[data-sw-lens-fallback]")).toBeNull();
    }
    expect(button).not.toHaveClass("sw-material");
    rerender(<Button variant="raised">保存</Button>);
    const original = button.className;
    rerender(
      <Button variant="raised" material="default">
        保存
      </Button>,
    );
    expect(button.className).toBe(original);
  });

  it("所有按钮样式可以独立使用材质，不改变状态、形状标记和 CTA 箭头", () => {
    const { rerender } = render(<Button>开始</Button>);
    const button = screen.getByRole("button");
    for (const variant of [
      "primary",
      "default",
      "destructive",
      "link",
      "secondary",
      "clean",
      "outline",
      "ghost",
      "danger",
      "cta",
      "raised",
      "floating",
      "shimmer",
      "glass",
    ] as const) {
      rerender(
        <Button variant={variant} material="liquid" loading>
          开始
        </Button>,
      );
      expect(button).toHaveAttribute("data-variant", variant);
      expect(button).toHaveClass("sw-material", "sw-glass-button");
      expect(button).toBeDisabled();
      expect(button).toHaveAttribute("aria-busy", "true");
      expect(button.querySelector(".sw-cta-arrow") !== null).toBe(
        variant === "cta",
      );
      expect(button.classList.contains("sw-shimmer")).toBe(
        variant === "shimmer",
      );
    }
  });

  it("按钮组只渲染一个折射层，切换材质保留焦点、分段禁用与波纹", () => {
    const click = vi.fn();
    function example(material: "liquid" | "frosted" | "default") {
      return (
        <ButtonGroup material={material} aria-label="素材操作">
          <RippleButton variant="glass" refraction onClick={click}>
            预览
          </RippleButton>
          <ShimmerButton disabled onClick={click}>
            生成
          </ShimmerButton>
          <CopyButton material="liquid" text="素材" />
        </ButtonGroup>
      );
    }
    const { rerender } = render(example("liquid"));
    const group = screen.getByRole("group");
    const button = screen.getByRole("button", { name: "预览" });
    expect(group.querySelectorAll("[data-sw-lens-fallback]")).toHaveLength(1);
    expect(group.querySelectorAll(".sw-segment")).toHaveLength(3);
    expect(button.querySelector("[data-sw-lens-fallback]")).toBeNull();
    button.focus();
    fireEvent.click(button);
    fireEvent.click(screen.getByRole("button", { name: "生成" }));
    expect(click).toHaveBeenCalledOnce();
    expect(button.querySelector(".sw-ripple")).toBeInTheDocument();
    rerender(example("frosted"));
    expect(button).toHaveFocus();
    expect(group.querySelector("[data-sw-lens-fallback]")).toBeNull();
    rerender(example("default"));
    expect(button).toHaveFocus();
    expect(group.querySelectorAll("[data-sw-lens-fallback]")).toHaveLength(2);
  });

  it("折射跟踪含内边距的按钮和分组外框，切换材质后停止观察", () => {
    const observe = vi.fn();
    const disconnect = vi.fn();
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Chrome/130");
    vi.stubGlobal("CSS", { supports: () => true });
    vi.stubGlobal("SVGFEDisplacementMapElement", class {});
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe = observe;
        disconnect = disconnect;
      },
    );
    try {
      const example = (material: "liquid" | "glass") => (
        <>
          <Button material={material}>播放</Button>
          <ButtonGroup aria-label="操作" material={material}>
            <Button>保存</Button>
          </ButtonGroup>
        </>
      );
      const { rerender } = render(example("liquid"));
      const button = screen.getByRole("button", { name: "播放" });
      expect(observe).toHaveBeenCalledWith(button, { box: "border-box" });
      expect(observe).toHaveBeenCalledWith(screen.getByRole("group"), {
        box: "border-box",
      });
      rerender(example("glass"));
      expect(disconnect).toHaveBeenCalledTimes(2);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("小圆角矩形的折射集中在边缘，内部保持中性", () => {
    const data = new Uint8ClampedArray(120 * 48 * 4);
    fillLensMap(data, 120, 48, 10);
    expect(data[(24 * 120 + 10) * 4]).toBe(128);
    expect(data[(24 * 120 + 1) * 4]).toBeGreaterThan(180);
  });

  it.each([120, 48])("宽 %i 的玻璃位移图中心中性，四边向内采样", (width) => {
    const height = 48;
    const data = new Uint8ClampedArray(width * height * 4);
    fillLensMap(data, width, height);
    function offset(x: number, y: number) {
      const i = (y * width + x) * 4;
      return [data[i] - 128, data[i + 1] - 128];
    }
    const cx = width / 2;
    const cy = height / 2;
    expect(offset(cx, cy).every((v) => Math.abs(v) <= 1)).toBe(true);
    expect(offset(0, cy)[0]).toBeGreaterThan(100);
    expect(offset(width - 1, cy)[0]).toBeLessThan(-100);
    expect(offset(cx, 0)[1]).toBeGreaterThan(100);
    expect(offset(cx, height - 1)[1]).toBeLessThan(-100);
    expect(offset(7, 7).every((v) => v > 60)).toBe(true);
  });

  it("玻璃默认不加载位移图，不支持折射时保持可操作，普通按钮忽略此选项", () => {
    const click = vi.fn();
    const { rerender } = render(<Button variant="glass">播放</Button>);
    const button = screen.getByRole("button", { name: "播放" });
    expect(button.querySelector("svg")).toBeNull();
    rerender(
      <Button variant="glass" refraction onClick={click}>
        播放
      </Button>,
    );
    expect(button.querySelector("[data-sw-lens-fallback]")).toBeInTheDocument();
    expect(button).not.toHaveAttribute("data-sw-refraction");
    expect(button).not.toHaveAttribute("refraction");
    fireEvent.click(button);
    expect(click).toHaveBeenCalledOnce();
    rerender(<Button refraction>播放</Button>);
    expect(button.querySelector("svg")).toBeNull();
    expect(button).toHaveAttribute("data-variant", "primary");
  });

  it("玻璃按钮按可见边界定位触点，释放捕获时清除高光并保留事件", () => {
    const down = vi.fn();
    const release = vi.fn();
    const click = vi.fn();
    const { rerender } = render(
      <Button
        variant="glass"
        onPointerDown={down}
        onLostPointerCapture={release}
        onClick={click}
      >
        播放
      </Button>,
    );
    const button = screen.getByRole("button", { name: "播放" });
    const bounds = vi
      .spyOn(button, "getBoundingClientRect")
      .mockReturnValue(new DOMRect(10, 20, 100, 40));
    const touch = () =>
      fireEvent(
        screen.getByText("播放"),
        Object.assign(
          new MouseEvent("pointerdown", {
            bubbles: true,
            clientX: 35,
            clientY: 50,
          }),
          { pointerType: "touch", isPrimary: true },
        ),
      );
    touch();
    expect(down).toHaveBeenCalledOnce();
    expect(button.style.getPropertyValue("--sw-glass-point")).toBe("25% 75%");
    expect(button).toHaveAttribute("data-sw-glass-touch");
    fireEvent.lostPointerCapture(screen.getByText("播放"));
    expect(button).not.toHaveAttribute("data-sw-glass-touch");
    expect(release).toHaveBeenCalledOnce();
    fireEvent.pointerUp(button);
    fireEvent.click(button);
    expect(click).toHaveBeenCalledOnce();

    touch();
    rerender(
      <Button material="frosted" onLostPointerCapture={release}>
        播放
      </Button>,
    );
    fireEvent.lostPointerCapture(button);
    rerender(<Button material="glass">播放</Button>);
    expect(button).not.toHaveAttribute("data-sw-glass-touch");
    expect(release).toHaveBeenCalledTimes(2);

    for (const props of [{ disabled: true }, { loading: true }]) {
      rerender(
        <Button variant="glass" {...props} onClick={click}>
          播放
        </Button>,
      );
      expect(button).toBeDisabled();
      bounds.mockClear();
      touch();
      expect(bounds).not.toHaveBeenCalled();
      expect(button).not.toHaveAttribute("data-sw-glass-touch");
      fireEvent.click(button);
      expect(click).toHaveBeenCalledOnce();
    }
  });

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

  it("前置图标独立反馈，忙碌优先且不会重复触发", () => {
    const click = vi.fn();
    function example(loading: boolean, success: boolean) {
      return (
        <RippleButton
          variant="raised"
          startIcon={<svg data-testid="upload" />}
          loading={loading}
          success={success}
          onClick={click}
        >
          上传图片
        </RippleButton>
      );
    }
    const { rerender } = render(example(false, false));
    const button = screen.getByRole("button", { name: "上传图片" });
    const label = screen.getByText("上传图片");
    expect(screen.getByTestId("upload")).toBeInTheDocument();
    rerender(example(true, true));
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByTestId("upload")).toBeNull();
    expect(button.querySelector(".lucide-loader-circle")).toBeInTheDocument();
    expect(label).toBeVisible();
    fireEvent.click(button);
    expect(button.querySelector(".sw-ripple")).toBeNull();
    expect(click).not.toHaveBeenCalled();
    rerender(example(false, true));
    expect(screen.getByText("上传图片")).toBe(label);
    expect(label).toBeVisible();
    expect(button.querySelector(".lucide-check")).toBeInTheDocument();
    expect(button).toBeEnabled();
    rerender(example(false, false));
    expect(screen.getByTestId("upload")).toBeInTheDocument();
    fireEvent.click(button);
    expect(click).toHaveBeenCalledOnce();
  });

  it("组合内各按钮独立响应，按下状态由调用方控制", () => {
    const click = vi.fn();
    const ref = createRef<HTMLButtonElement>();
    const { rerender } = render(
      <ButtonGroup aria-label="笔记操作">
        <Button
          variant="clean"
          size="icon"
          ref={ref}
          aria-label="置顶"
          aria-pressed={false}
          onClick={click}
        />
        <Button variant="clean" disabled onClick={click}>
          收藏
        </Button>
      </ButtonGroup>,
    );
    const pin = screen.getByRole("button", { name: "置顶", pressed: false });
    expect(screen.getByRole("group", { name: "笔记操作" })).toContainElement(
      pin,
    );
    expect(ref.current).toBe(pin);
    fireEvent.click(pin);
    fireEvent.click(screen.getByRole("button", { name: "收藏" }));
    expect(click).toHaveBeenCalledOnce();
    expect(pin).toHaveAttribute("aria-pressed", "false");
    rerender(
      <ButtonGroup aria-label="笔记操作">
        <Button variant="clean" size="icon" aria-label="置顶" aria-pressed />
      </ButtonGroup>,
    );
    expect(pin).toHaveAttribute("aria-pressed", "true");
  });

  it("仅文字 CTA 附加装饰箭头，浮动按钮可提交表单", () => {
    const { rerender } = render(<Button variant="cta">继续</Button>);
    const button = screen.getByRole("button", { name: "继续" });
    expect(button.querySelector(".sw-cta-arrow")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    rerender(
      <Button variant="floating" size="icon" type="submit" aria-label="保存" />,
    );
    expect(button.querySelector(".sw-cta-arrow")).toBeNull();
    expect(button).toHaveAttribute("type", "submit");
    expect(button).toHaveAccessibleName("保存");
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

describe("Checkbox 与 Label", () => {
  it("半选项由标签切换到勾选，再次点击取消，两个 ref 都指向原生控件", async () => {
    const ref = createRef<HTMLButtonElement>();
    const label = createRef<HTMLLabelElement>();
    const change = vi.fn();
    render(
      <>
        <Checkbox
          ref={ref}
          id="files"
          defaultChecked="indeterminate"
          onCheckedChange={change}
        />
        <Label ref={label} htmlFor="files">
          同步附件
        </Label>
      </>,
    );
    const box = screen.getByRole("checkbox", { name: "同步附件" });
    expect(ref.current).toBe(box);
    expect(label.current).toBe(screen.getByText("同步附件"));
    expect(box).toBePartiallyChecked();
    expect(box.querySelector(".lucide-minus")).toBeInTheDocument();
    fireEvent.click(label.current!);
    expect(change).toHaveBeenLastCalledWith(true);
    expect(box).toBeChecked();
    expect(box.querySelector(".lucide-check")).toBeInTheDocument();
    // 这里只验证标签、勾选和图标替换。弹簧退场允许慢速机器跨过默认的一秒等待窗口。
    await waitFor(() => expect(box.querySelector(".lucide-minus")).toBeNull(), {
      timeout: 2000,
    });
    fireEvent.click(box);
    expect(change).toHaveBeenLastCalledWith(false);
    expect(box).not.toBeChecked();
    await waitFor(() => expect(box.querySelector("svg")).toBeNull(), {
      timeout: 2000,
    });
  });

  it("受控半选等待宿主更新，禁用后关联标签不能修改", () => {
    const change = vi.fn();
    const example = (disabled: boolean) => (
      <Label>
        <Checkbox
          disabled={disabled}
          checked={disabled ? true : "indeterminate"}
          onCheckedChange={change}
        />
        选择笔记
      </Label>
    );
    const { rerender } = render(example(false));
    const box = screen.getByRole("checkbox");
    fireEvent.click(box);
    expect(change).toHaveBeenCalledWith(true);
    expect(box).toBePartiallyChecked();
    rerender(example(true));
    expect(box).toBeDisabled();
    expect(box).toBeChecked();
    fireEvent.click(screen.getByText("选择笔记"));
    expect(change).toHaveBeenCalledOnce();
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
  it("待复制期间切换材质不重复写入，完成状态保留到复位", async () => {
    let resolve!: () => void;
    const write = vi.fn(
      () =>
        new Promise<void>((done) => {
          resolve = done;
        }),
    );
    clipboard(write);
    const { rerender } = render(<CopyButton material="frosted" text="按钮" />);
    const button = screen.getByRole("button");
    fireEvent.click(button);
    rerender(<CopyButton material="liquid" text="按钮" />);
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(write).toHaveBeenCalledOnce();
    await act(async () => resolve());
    expect(button).toHaveAccessibleName("已复制");
    rerender(<CopyButton material="glass" text="按钮" />);
    expect(button).toHaveAttribute("data-status", "success");
  });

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
  it.each(["关闭对话框", "关闭"])(
    "只在启用时添加「%s」，点击后立即隔离",
    async (name) => {
      const example = (enabled = false) => (
        <Dialog defaultOpen>
          <DialogContent showCloseButton={enabled && name === "关闭对话框"}>
            <DialogTitle>编辑</DialogTitle>
            <DialogDescription>修改内容</DialogDescription>
            <DialogFooter showCloseButton={enabled && name === "关闭"}>
              操作
            </DialogFooter>
          </DialogContent>
        </Dialog>
      );
      const { rerender } = render(example());
      const dialog = await screen.findByRole("dialog");
      expect(screen.queryByRole("button")).toBeNull();
      rerender(example(true));
      fireEvent.click(screen.getByRole("button", { name }));
      expect(dialog).toHaveAttribute("inert");
      await waitFor(() => expect(dialog).not.toBeInTheDocument());
    },
  );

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

describe("Input", () => {
  it("透传原生 ref 和插槽，清除后发出 change、恢复焦点，表单重置时恢复默认值", async () => {
    const ref = createRef<HTMLInputElement>();
    const change = vi.fn();
    render(
      <form>
        <Input
          ref={ref}
          size="lg"
          prefix={<span>¥</span>}
          suffix="元"
          defaultValue="15"
          clearable
          error
          onChange={(event) => change(event.target.value)}
        />
      </form>,
    );
    const field = screen.getByRole("textbox");
    expect(ref.current).toBe(field);
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(field.parentElement).toHaveClass(
      "swell:h-12",
      "swell:border-sw-danger",
      "swell:focus-within:outline-2",
      "swell:focus-within:outline-sw-accent",
    );
    expect(field.parentElement).toHaveTextContent("¥元");
    fireEvent.click(screen.getByRole("button", { name: "清除输入" }));
    expect(change).toHaveBeenCalledWith("");
    expect(field).toHaveFocus();
    expect(field).toHaveValue("");
    await waitFor(() => expect(screen.queryByRole("button")).toBeNull());
    ref.current!.form!.reset();
    expect(await screen.findByRole("button")).toBeEnabled();
    expect(field).toHaveValue("15");
  });
  it("受控值由宿主决定，只读、禁用时不显示清除按钮", async () => {
    const change = vi.fn();
    const props = { value: "固定", clearable: true, onChange: change };
    const { rerender } = render(<Input {...props} />);
    fireEvent.click(screen.getByRole("button"));
    expect(change).toHaveBeenCalledOnce();
    expect(screen.getByRole("textbox")).toHaveValue("固定");
    rerender(<Input {...props} readOnly />);
    await waitFor(() => expect(screen.queryByRole("button")).toBeNull());
    rerender(<Input {...props} disabled />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("Radix 浮层", () => {
  beforeEach(() => {
    // JSDOM 没有实际布局，补齐 Popper 的尺寸订阅与选项滚动接口。
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: vi.fn(),
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
  });
  // JSDOM 26 缺少 PointerEvent。保留 Motion 在键盘按压时实际发出的主指针事件。
  function installPointerEvent() {
    vi.stubGlobal(
      "PointerEvent",
      class extends MouseEvent {
        readonly isPrimary: boolean;
        readonly pointerType: string;
        constructor(type: string, init: PointerEventInit = {}) {
          super(type, init);
          this.isPrimary = init.isPrimary ?? false;
          this.pointerType = init.pointerType ?? "";
        }
      },
    );
  }

  it.each(["native", "button", "link"])(
    "聚焦 %s 后 Enter 只打开一次 DropdownMenu",
    async (kind) => {
      installPointerEvent();
      const change = vi.fn();
      const key = vi.fn();
      render(
        <DropdownMenu onOpenChange={change}>
          <DropdownMenuTrigger asChild onKeyDown={key}>
            {kind === "native" ? (
              <button>操作</button>
            ) : kind === "button" ? (
              <Button>操作</Button>
            ) : (
              <Button asChild onTap={vi.fn()}>
                <a href="#menu">操作</a>
              </Button>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>归档</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>,
      );
      const trigger = screen.getByRole(kind === "link" ? "link" : "button");
      act(() => trigger.focus());
      fireEvent.keyDown(trigger, { key: "Enter" });
      fireEvent.keyUp(document.activeElement!, { key: "Enter" });
      expect(key).toHaveBeenCalledOnce();
      expect(change).toHaveBeenCalledExactlyOnceWith(true);
      expect(trigger).toHaveAttribute("aria-expanded", "true");
      expect(await screen.findByRole("menu")).not.toHaveAttribute("inert");
    },
  );

  it.each([
    ["DropdownMenuTrigger", "disabled"],
    ["DropdownMenuTrigger", "loading"],
    ["TooltipTrigger", "disabled"],
    ["TooltipTrigger", "loading"],
  ] as const)(
    "%s 在外层时，聚焦后切为 %s 不可展开或选中菜单",
    async (outer, state) => {
      const change = vi.fn();
      const select = vi.fn();
      const ancestor = vi.fn();
      const example = (blocked: boolean) => {
        const button = (
          <Button
            asChild
            disabled={blocked && state === "disabled"}
            loading={blocked && state === "loading"}
          >
            <a href="#note">操作</a>
          </Button>
        );
        return (
          <div onKeyDown={ancestor}>
            <TooltipProvider>
              <Tooltip>
                <DropdownMenu onOpenChange={change}>
                  {outer === "DropdownMenuTrigger" ? (
                    <DropdownMenuTrigger asChild>
                      <TooltipTrigger asChild>{button}</TooltipTrigger>
                    </DropdownMenuTrigger>
                  ) : (
                    <TooltipTrigger asChild>
                      <DropdownMenuTrigger asChild>
                        {button}
                      </DropdownMenuTrigger>
                    </TooltipTrigger>
                  )}
                  <DropdownMenuContent>
                    <DropdownMenuItem onSelect={select}>归档</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </Tooltip>
            </TooltipProvider>
          </div>
        );
      };
      const { rerender } = render(example(false));
      const link = screen.getByRole("link");
      act(() => link.focus());
      rerender(example(true));
      expect(link).toHaveFocus();
      expect(link).toHaveAttribute("aria-disabled", "true");
      const allowed = fireEvent.keyDown(link, { key: "ArrowDown" });
      fireEvent.keyDown(document.activeElement!, { key: "Enter" });
      expect(change).not.toHaveBeenCalled();
      expect(select).not.toHaveBeenCalled();
      expect(screen.queryByRole("menu")).toBeNull();
      expect(allowed).toBe(false);
      expect(ancestor).not.toHaveBeenCalled();
      expect(fireEvent.keyDown(link, { key: "Tab" })).toBe(true);
      expect(ancestor).toHaveBeenCalledOnce();
      rerender(example(false));
      fireEvent.keyDown(link, { key: "ArrowDown" });
      expect(change).toHaveBeenCalledExactlyOnceWith(true);
      const item = await screen.findByRole("menuitem");
      await waitFor(() => expect(item).toHaveFocus());
      fireEvent.keyDown(item, { key: "Enter" });
      expect(select).toHaveBeenCalledOnce();
    },
  );

  it("菜单触发器按最终节点的禁用状态拦截键盘、指针和右键", () => {
    installPointerEvent();
    const change = vi.fn();
    const trigger = vi.fn();
    render(
      <>
        <DropdownMenu onOpenChange={change}>
          <DropdownMenuTrigger
            asChild
            onPointerDown={trigger}
            onKeyDown={trigger}
          >
            <a href="#note" aria-disabled="true">
              下拉
            </a>
          </DropdownMenuTrigger>
        </DropdownMenu>
        <ContextMenu onOpenChange={change}>
          <ContextMenuTrigger
            asChild
            onPointerDown={trigger}
            onContextMenu={trigger}
          >
            <button disabled>右键</button>
          </ContextMenuTrigger>
        </ContextMenu>
      </>,
    );
    const link = screen.getByRole("link");
    for (const key of ["ArrowDown", "Enter", " ", "Spacebar"]) {
      expect(fireEvent.keyDown(link, { key })).toBe(false);
    }
    expect(
      fireEvent.pointerDown(link, { button: 0, pointerType: "mouse" }),
    ).toBe(false);
    const button = screen.getByRole("button");
    expect(fireEvent.pointerDown(button, { pointerType: "touch" })).toBe(false);
    expect(fireEvent.contextMenu(button)).toBe(false);
    expect(trigger).not.toHaveBeenCalled();
    expect(change).not.toHaveBeenCalled();
  });

  it.each(["disabled", "loading"] as const)(
    "asChild 从可用切到 %s 后，保留焦点也无法触发手势或两种菜单",
    async (state) => {
      installPointerEvent();
      const change = vi.fn();
      const tap = vi.fn();
      const child = vi.fn();
      const example = (blocked: boolean) => (
        <ContextMenu onOpenChange={change}>
          <DropdownMenu onOpenChange={change}>
            <ContextMenuTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button
                  asChild
                  disabled={blocked && state === "disabled"}
                  loading={blocked && state === "loading"}
                  whileTap={{ scale: 0.7 }}
                  onTap={tap}
                >
                  <a
                    href="#blocked"
                    tabIndex={0}
                    onPointerDown={child}
                    onKeyDown={child}
                    onAuxClick={child}
                    onContextMenu={child}
                    onClick={child}
                  >
                    操作
                  </a>
                </Button>
              </DropdownMenuTrigger>
            </ContextMenuTrigger>
          </DropdownMenu>
        </ContextMenu>
      );
      const { rerender } = render(example(false));
      const link = screen.getByRole("link");
      act(() => link.focus());
      rerender(example(true));
      expect(link).toHaveFocus();
      expect(link).toHaveAttribute("aria-disabled", "true");
      expect(link).toHaveAttribute("tabindex", "-1");
      expect(
        fireEvent.pointerDown(link, {
          button: 0,
          pointerType: "mouse",
          isPrimary: true,
        }),
      ).toBe(false);
      fireEvent.pointerUp(link, {
        button: 0,
        pointerType: "mouse",
        isPrimary: true,
      });
      expect(fireEvent.click(link)).toBe(false);
      expect(fireEvent.contextMenu(link)).toBe(false);
      expect(
        fireEvent(
          link,
          new MouseEvent("auxclick", {
            button: 1,
            bubbles: true,
            cancelable: true,
          }),
        ),
      ).toBe(false);
      for (const key of [" ", "Spacebar", "Enter"]) {
        expect(fireEvent.keyDown(link, { key })).toBe(false);
        fireEvent.keyUp(link, { key });
      }
      await act(async () => {
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );
      });
      expect(link.style.transform).not.toContain("scale");
      expect(change).not.toHaveBeenCalled();
      expect(child).not.toHaveBeenCalled();
      expect(tap).not.toHaveBeenCalled();
      // ArrowDown 是下拉菜单的展开键，其他导航键保留浏览器默认行为。
      expect(fireEvent.keyDown(link, { key: "ArrowDown" })).toBe(false);
      for (const key of [
        "Tab",
        "Escape",
        "ArrowUp",
        "ArrowLeft",
        "ArrowRight",
      ]) {
        expect(fireEvent.keyDown(link, { key })).toBe(true);
      }
      expect(fireEvent.keyDown(link, { key: "Tab", shiftKey: true })).toBe(
        true,
      );
      expect(child).toHaveBeenCalledTimes(7);
      expect(change).not.toHaveBeenCalled();
      rerender(example(false));
      expect(link).toHaveAttribute("tabindex", "0");
      fireEvent.pointerDown(link, {
        button: 0,
        pointerType: "mouse",
        isPrimary: true,
      });
      fireEvent.pointerUp(link, {
        button: 0,
        pointerType: "mouse",
        isPrimary: true,
      });
      await waitFor(() => expect(tap).toHaveBeenCalledOnce());
      expect(change).toHaveBeenCalledExactlyOnceWith(true);
    },
  );

  it("组合式 Select 支持分组、自定义内容与 ref，Esc 后立即拦截旧选项并可重开提交", async () => {
    const change = vi.fn();
    const ref = createRef<HTMLButtonElement>();
    const panel = createRef<HTMLDivElement>();
    render(
      <Select onValueChange={change}>
        <SelectTrigger ref={ref} aria-label="字号">
          <SelectValue placeholder="选择字号" />
        </SelectTrigger>
        <SelectContent ref={panel} className="swell:z-[70]">
          <SelectGroup>
            <SelectLabel>常用字号</SelectLabel>
            <SelectItem value="12" disabled>
              小号
            </SelectItem>
            <SelectSeparator data-testid="font-divider" />
            <SelectItem value="16">
              <span>正文</span>
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>,
    );
    const trigger = screen.getByRole("combobox", { name: "字号" });
    expect(trigger).toHaveTextContent("选择字号");
    expect(ref.current).toBe(trigger);
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    const option = await screen.findByRole("option", { name: "正文" });
    const list = screen.getByRole("listbox");
    expect(panel.current).toBe(list);
    expect(list).toHaveClass("swell:z-[70]");
    expect(screen.getByRole("group")).toHaveAccessibleName("常用字号");
    expect(screen.getByTestId("font-divider")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    await waitFor(() => expect(option).toHaveFocus());
    fireEvent.keyDown(option, { key: "Escape" });
    expect(list).toHaveAttribute("inert");
    expect(trigger).toHaveFocus();
    fireEvent.keyDown(option, { key: "Enter" });
    fireEvent.click(option);
    expect(change).not.toHaveBeenCalled();
    fireEvent.keyDown(trigger, { key: "Enter" });
    expect(list).not.toHaveAttribute("inert");
    await waitFor(() => expect(option).toHaveFocus());
    // Radix 已选值，仍须取消浏览器随后对新焦点触发的默认 click。
    expect(fireEvent.keyDown(option, { key: "Enter" })).toBe(false);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(change).toHaveBeenCalledExactlyOnceWith("16");
    await waitFor(() => expect(list).not.toBeInTheDocument());
    expect(trigger).toHaveTextContent("正文");
  });

  it("传入空 options 时也优先使用扁平入口", () => {
    render(
      <Select options={[]} placeholder="空列表">
        <span>组合内容</span>
      </Select>,
    );
    expect(screen.getByRole("combobox")).toHaveTextContent("空列表");
    expect(screen.queryByText("组合内容")).toBeNull();
  });

  it.each([
    {
      name: "DropdownMenu",
      Root: DropdownMenu,
      Trigger: DropdownMenuTrigger,
      Portal: DropdownMenuPortal,
      Content: DropdownMenuContent,
      Group: DropdownMenuGroup,
      Label: DropdownMenuLabel,
      Item: DropdownMenuItem,
      Separator: DropdownMenuSeparator,
      Sub: DropdownMenuSub,
      SubTrigger: DropdownMenuSubTrigger,
      SubContent: DropdownMenuSubContent,
    },
    {
      name: "ContextMenu",
      Root: ContextMenu,
      Trigger: ContextMenuTrigger,
      Portal: ContextMenuPortal,
      Content: ContextMenuContent,
      Group: ContextMenuGroup,
      Label: ContextMenuLabel,
      Item: ContextMenuItem,
      Separator: ContextMenuSeparator,
      Sub: ContextMenuSub,
      SubTrigger: ContextMenuSubTrigger,
      SubContent: ContextMenuSubContent,
    },
  ])(
    "$name 的子菜单在独立 Portal 中选择一次，父子退场同时隔离",
    async ({
      name,
      Root,
      Trigger,
      Portal,
      Content,
      Group,
      Label,
      Item,
      Separator,
      Sub,
      SubTrigger,
      SubContent,
    }) => {
      const select = vi.fn();
      const change = vi.fn();
      const ref = createRef<HTMLButtonElement>();
      const host = document.createElement("div");
      document.body.appendChild(host);
      try {
        render(
          <Root onOpenChange={change}>
            <Trigger asChild>
              <Button ref={ref}>笔记操作</Button>
            </Trigger>
            <Portal container={host}>
              <Content>
                <Label>当前笔记</Label>
                <Group>
                  <Item disabled onSelect={select}>
                    不可用
                  </Item>
                  <Sub>
                    <SubTrigger>移动到</SubTrigger>
                    <SubContent>
                      <Item onSelect={select}>归档</Item>
                    </SubContent>
                  </Sub>
                </Group>
                <Separator />
                <Item variant="destructive" inset onSelect={select}>
                  删除
                </Item>
              </Content>
            </Portal>
          </Root>,
        );
        const trigger = screen.getByRole("button");
        expect(ref.current).toBe(trigger);
        if (name === "ContextMenu")
          fireEvent.contextMenu(trigger, { clientX: 12, clientY: 34 });
        else fireEvent.keyDown(trigger, { key: "ArrowDown" });
        const menu = await screen.findByRole("menu");
        expect(host).toContainElement(menu);
        expect(change).toHaveBeenCalledWith(true);
        expect(menu).toHaveTextContent("当前笔记");
        expect(screen.getByRole("separator")).toBeInTheDocument();
        const danger = screen.getByRole("menuitem", { name: "删除" });
        expect(danger).toHaveAttribute("data-variant", "destructive");
        expect(danger).toHaveClass("swell:pl-8");
        fireEvent.click(screen.getByText("不可用"));
        expect(select).not.toHaveBeenCalled();
        fireEvent.keyDown(screen.getByRole("menuitem", { name: "移动到" }), {
          key: "ArrowRight",
        });
        const item = await screen.findByRole("menuitem", { name: "归档" });
        const sub = item.closest<HTMLElement>('[role="menu"]')!;
        expect(host).not.toContainElement(sub);
        expect(sub).toHaveClass("sw-submenu", "swell:wrap-anywhere");
        expect(item).toHaveClass(
          "swell:data-highlighted:focus-visible:-outline-offset-2",
        );
        fireEvent.click(item);
        expect(select).toHaveBeenCalledOnce();
        expect(change).toHaveBeenLastCalledWith(false);
        for (const layer of [menu, sub]) {
          expect(layer).toHaveAttribute("inert");
          expect(layer).toHaveStyle({ pointerEvents: "none" });
        }
        fireEvent.keyDown(item, { key: "Enter" });
        fireEvent.click(danger);
        expect(select).toHaveBeenCalledOnce();
        await waitFor(() => expect(menu).not.toBeInTheDocument());
        expect(sub).not.toBeInTheDocument();
      } finally {
        host.remove();
      }
    },
  );

  it("DropdownMenu 触发器透传 ref 和事件，Esc 关闭后不能误选", async () => {
    const ref = createRef<HTMLButtonElement>();
    const key = vi.fn();
    const select = vi.fn();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger ref={ref} asChild>
          <Button onKeyDown={key}>更多</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={select}>删除</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    const trigger = screen.getByRole("button");
    expect(ref.current).toBe(trigger);
    fireEvent.keyDown(trigger, { key: "Enter" });
    expect(key).toHaveBeenCalledOnce();
    const menu = await screen.findByRole("menu");
    const item = screen.getByRole("menuitem");
    fireEvent.keyDown(item, { key: "Escape" });
    expect(menu).toHaveAttribute("inert");
    fireEvent.keyDown(item, { key: "Enter" });
    fireEvent.click(item);
    expect(select).not.toHaveBeenCalled();
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("Select 键盘展开、跳过禁用项、提交值并把焦点还给触发器", async () => {
    const change = vi.fn();
    render(
      <form aria-label="偏好">
        <Select
          aria-label="色调"
          name="tone"
          defaultValue="light"
          onValueChange={change}
          options={[
            { value: "light", label: "浅色" },
            { value: "system", label: "系统", disabled: true },
            { value: "dark", label: "深色" },
          ]}
        />
      </form>,
    );
    const trigger = screen.getByRole("combobox", { name: "色调" });
    expect(trigger).toHaveTextContent("浅色");
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    const first = await screen.findByRole("option", { name: "浅色" });
    await waitFor(() => expect(first).toHaveFocus());
    expect(first).toHaveAttribute("aria-selected", "true");
    expect(first.querySelector("svg")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "系统" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    fireEvent.keyDown(first, { key: "ArrowDown" });
    const last = screen.getByRole("option", { name: "深色" });
    await waitFor(() => expect(last).toHaveFocus());
    expect(fireEvent.keyDown(last, { key: "Enter" })).toBe(false);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(change).toHaveBeenCalledWith("dark");
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(trigger).toHaveTextContent("深色");
    expect(
      new FormData(screen.getByRole("form") as HTMLFormElement).get("tone"),
    ).toBe("dark");
  });

  it("Select 按 Esc 后立即停用退场选项，快速 Enter 不会误选", async () => {
    const change = vi.fn();
    const ref = createRef<HTMLButtonElement>();
    render(
      <Select
        ref={ref}
        aria-label="色调"
        defaultValue="light"
        onValueChange={change}
        options={[
          { value: "light", label: "浅色" },
          { value: "dark", label: "深色" },
        ]}
      />,
    );
    const trigger = screen.getByRole("combobox");
    expect(ref.current).toBe(trigger);
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    const first = await screen.findByRole("option", { name: "浅色" });
    await waitFor(() => expect(first).toHaveFocus());
    fireEvent.keyDown(first, { key: "ArrowDown" });
    const next = screen.getByRole("option", { name: "深色" });
    await waitFor(() => expect(next).toHaveFocus());
    expect(next).toHaveClass("swell:data-highlighted:outline-sw-accent");
    const listbox = screen.getByRole("listbox");
    fireEvent.keyDown(next, { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
    expect(trigger.closest('[aria-hidden="true"]')).toBeNull();
    expect(listbox).toHaveAttribute("inert");
    expect(listbox).toHaveStyle({ pointerEvents: "none" });
    expect(listbox).toHaveClass("swell:pointer-events-none");
    fireEvent.keyDown(next, { key: "Enter" });
    fireEvent.click(next);
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });
    expect(trigger).toHaveTextContent("浅色");
    expect(change).not.toHaveBeenCalled();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(listbox).not.toHaveAttribute("inert");
    await waitFor(() => expect(first).toHaveFocus());
    fireEvent.keyDown(first, { key: "ArrowDown" });
    await waitFor(() => expect(next).toHaveFocus());
  });

  it("Tooltip 箭头、层级和嵌套触发器可组合，退场期禁用交互", async () => {
    const ref = createRef<HTMLButtonElement>();
    const focus = vi.fn();
    render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild ref={ref}>
            <Button onFocus={focus}>提示</Button>
          </TooltipTrigger>
          <TooltipContent showArrow className="swell:z-[70]">
            帮助说明
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    const trigger = screen.getByRole("button");
    expect(ref.current).toBe(trigger);
    fireEvent.focus(trigger);
    const tip = await screen.findByRole("tooltip");
    expect(focus).toHaveBeenCalledOnce();
    expect(tip).toHaveClass("swell:z-[70]");
    expect(tip).not.toHaveClass("swell:z-50");
    expect(tip.querySelector("svg")).toHaveClass("swell:fill-sw-primary");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(tip).toHaveAttribute("inert");
    await waitFor(() => expect(tip).not.toBeInTheDocument());
  });

  it("Tooltip 聚焦后关联描述，按 Escape 关闭", async () => {
    render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger>帮助</TooltipTrigger>
          <TooltipContent>键盘快捷键</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    const button = screen.getByRole("button");
    fireEvent.focus(button);
    const tip = await screen.findByRole("tooltip");
    expect(button).toHaveAccessibleDescription("键盘快捷键");
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(tip).not.toBeInTheDocument());
    expect(button).not.toHaveAttribute("aria-describedby");
  });
});

it.each(["left", "right", "bottom"] as const)(
  "Drawer 从 %s 打开并在退出后恢复焦点",
  async (side) => {
    render(
      <Drawer>
        <DrawerTrigger>展开</DrawerTrigger>
        <DrawerContent side={side}>
          <DrawerHeader>
            <DrawerTitle>偏好</DrawerTitle>
            <DrawerDescription>动效参数</DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <DrawerClose>收起</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>,
    );
    const trigger = screen.getByRole("button");
    fireEvent.click(trigger);
    const panel = await screen.findByRole("dialog", { name: "偏好" });
    expect(panel).toHaveAccessibleDescription("动效参数");
    expect(panel).toHaveAttribute("data-side", side);
    if (side === "bottom") fireEvent.keyDown(document, { key: "Escape" });
    else fireEvent.click(screen.getByRole("button", { name: "收起" }));
    await waitFor(() => expect(panel).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
);

it.each([
  ["Dialog", DialogContent],
  ["Drawer", DrawerContent],
] as const)(
  "%s 退场时立即归还焦点，旧面板不再响应提交或按键",
  async (_, Content) => {
    const submit = vi.fn();
    const key = vi.fn();
    const ref = createRef<HTMLButtonElement>();
    render(
      <>
        <Dialog>
          <DialogTrigger asChild ref={ref}>
            <Button>打开</Button>
          </DialogTrigger>
          <Content>
            <DialogTitle>确认操作</DialogTitle>
            <DialogDescription>检查后提交</DialogDescription>
            <Button onClick={submit} onKeyDown={key}>
              提交
            </Button>
          </Content>
        </Dialog>
        <button>下一个</button>
      </>,
    );
    const trigger = screen.getByRole("button", { name: "打开" });
    expect(ref.current).toBe(trigger);
    fireEvent.click(trigger);
    const panel = await screen.findByRole("dialog");
    const button = screen.getByRole("button", { name: "提交" });
    await waitFor(() => expect(button).toHaveFocus());
    fireEvent.keyDown(document, { key: "Escape" });
    expect(panel).toHaveAttribute("inert");
    expect(panel).toHaveStyle({ pointerEvents: "none" });
    expect(panel).toHaveClass("swell:pointer-events-none");
    expect(trigger).toHaveFocus();
    fireEvent.keyDown(button, { key: "Enter" });
    button.click();
    expect(key).not.toHaveBeenCalled();
    expect(submit).not.toHaveBeenCalled();
    const next = screen.getByRole("button", { name: "下一个" });
    next.focus();
    await waitFor(() => expect(panel).not.toBeInTheDocument());
    expect(next).toHaveFocus();
  },
);

it.each([
  ["Dialog", DialogContent],
  ["Drawer", DrawerContent],
] as const)(
  "%s 按 Esc 关闭 80ms 后快速重开，焦点回到复用的面板内",
  async (_, Content) => {
    render(
      <Dialog>
        <DialogTrigger>打开</DialogTrigger>
        <Content>
          <DialogTitle>偏好设置</DialogTitle>
          <DialogDescription>调整动效</DialogDescription>
          <DialogClose>关闭</DialogClose>
        </Content>
      </Dialog>,
    );
    const trigger = screen.getByRole("button", { name: "打开" });
    fireEvent.click(trigger);
    const panel = await screen.findByRole("dialog");
    const close = screen.getByRole("button", { name: "关闭" });
    await waitFor(() => expect(close).toHaveFocus());
    // 等待面板进场，避免首帧前就关闭、动画原地结束而未覆盖退场复用。
    await waitFor(() => expect(panel.style.transform).toBe("none"));
    fireEvent.keyDown(close, { key: "Escape" });
    expect(trigger).toHaveFocus();
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 80));
    });
    expect(panel).toBeInTheDocument();
    expect(panel).toHaveAttribute("inert");
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog")).toBe(panel);
    expect(panel).not.toHaveAttribute("inert");
    expect(trigger.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(panel.contains(document.activeElement)).toBe(true);
    expect(document.activeElement?.closest('[aria-hidden="true"]')).toBeNull();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(trigger).toHaveFocus();
  },
);

describe("Toast", () => {
  afterEach(() => vi.useRealTimers());
  function Notifications() {
    const { toast } = useToast();
    return (
      <>
        {(["default", "success", "warning", "error"] as const).map(
          (variant) => (
            <button
              key={variant}
              onClick={() =>
                toast({
                  variant,
                  message: variant + " 提示",
                  duration: variant === "error" ? 0 : undefined,
                })
              }
            >
              {variant}
            </button>
          ),
        )}
      </>
    );
  }
  it("悬停暂停、离开后按剩余时长关闭，保留手动关闭的错误提示", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
    render(
      <ToastProvider duration={3000}>
        <Notifications />
        <Toaster />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText("success"));
    fireEvent.click(screen.getByText("error"));
    const notice = screen.getByRole("status");
    const bar = notice.parentElement!.querySelector(".sw-countdown");
    expect(bar).toHaveStyle({ animationDuration: "3000ms" });
    const advance = (ms: number) =>
      act(() => {
        vi.advanceTimersByTime(ms);
      });
    advance(1800);
    fireEvent.mouseEnter(notice);
    expect(bar).toHaveStyle({ animationPlayState: "paused" });
    advance(4000);
    fireEvent.mouseLeave(notice);
    expect(bar).toHaveStyle({ animationPlayState: "running" });
    advance(1199);
    expect(vi.getTimerCount()).toBe(1);
    advance(1);
    expect(vi.getTimerCount()).toBe(0);
    vi.useRealTimers();
    await waitFor(() => expect(notice).not.toBeInTheDocument());
    expect(screen.getByRole("alert")).toHaveTextContent("error 提示");
    fireEvent.click(screen.getByRole("button", { name: "关闭提示" }));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
  });
  it("多条通知独立显示并在卸载时清理计时器", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const { unmount } = render(
      <ToastProvider>
        <Notifications />
        <Toaster />
      </ToastProvider>,
    );
    for (const name of ["default", "warning"]) {
      fireEvent.click(screen.getByText(name));
      expect(screen.getByText(name + " 提示").parentElement).toHaveAttribute(
        "data-variant",
        name,
      );
    }
    expect(vi.getTimerCount()).toBe(2);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

it("Progress 限制数值范围，不定进度省略当前值", () => {
  const { rerender } = render(
    <Progress value={120} shimmer aria-label="载入" />,
  );
  const bar = screen.getByRole("progressbar", { name: "载入" });
  expect(bar).toHaveAttribute("aria-valuenow", "100");
  expect(bar.firstElementChild).toHaveClass("sw-progress-shine");
  rerender(<Progress value={-5} />);
  expect(bar).toHaveAttribute("aria-valuenow", "0");
  rerender(<Progress indeterminate />);
  expect(bar).not.toHaveAttribute("aria-valuenow");
  expect(bar.firstElementChild).toHaveClass("sw-pending");
});

it("BlurText 支持逐词、整段和无动效文本，ShinyText 支持暂停", () => {
  const { container, rerender } = render(<BlurText>Make it move.</BlurText>);
  const parts = () => container.querySelectorAll('[aria-hidden="true"] > span');
  expect(parts()).toHaveLength(3);
  rerender(<BlurText>北京欢迎你</BlurText>);
  expect(parts().length).toBeGreaterThan(1);
  expect(Array.from(parts(), (part) => part.textContent).join("")).toBe(
    "北京欢迎你",
  );
  rerender(<BlurText by="text">Make it move.</BlurText>);
  expect(parts()).toHaveLength(1);
  rerender(<BlurText reducedMotion>Make it move.</BlurText>);
  expect(parts()).toHaveLength(0);
  expect(container.textContent).toBe("Make it move.");
  rerender(
    <ShinyText paused duration={5}>
      流光
    </ShinyText>,
  );
  expect(screen.getByText("流光")).toHaveClass("sw-shiny-text");
  expect(screen.getByText("流光")).toHaveStyle({
    animationDuration: "5s",
    animationPlayState: "paused",
  });
});

it("RippleButton 保留 Button 状态，从触点扩散并移除波纹", async () => {
  const click = vi.fn();
  const { rerender } = render(
    <RippleButton variant="secondary" onClick={click}>
      确认
    </RippleButton>,
  );
  const button = screen.getByRole("button");
  vi.spyOn(button, "getBoundingClientRect").mockReturnValue(
    new DOMRect(10, 20, 100, 60),
  );
  fireEvent.click(button, { detail: 1, clientX: 30, clientY: 40 });
  const wave = button.querySelector<HTMLElement>(".sw-ripple")!;
  expect(wave.parentElement).toBe(button);
  expect(button).toHaveAttribute("data-variant", "secondary");
  expect(
    parseFloat(wave.style.left) + parseFloat(wave.style.width) / 2,
  ).toBeCloseTo(20);
  expect(
    parseFloat(wave.style.top) + parseFloat(wave.style.height) / 2,
  ).toBeCloseTo(20);
  await waitFor(() => expect(wave).not.toBeInTheDocument());
  rerender(
    <RippleButton loading onClick={click}>
      确认
    </RippleButton>,
  );
  fireEvent.click(button);
  expect(click).toHaveBeenCalledOnce();
  expect(button).toBeDisabled();
  rerender(<RippleButton success>确认</RippleButton>);
  expect(button).toHaveAttribute("data-status", "success");
});

it("系统开启减少动效时，文字直接呈现，点击不触发波纹", () => {
  const preference = Object.assign(new EventTarget(), { matches: true });
  vi.stubGlobal("matchMedia", () => preference);
  try {
    const { container } = render(
      <>
        <BlurText>清晰文字</BlurText>
        <RippleButton>波纹</RippleButton>
      </>,
    );
    expect(screen.getByText("清晰文字").parentElement).toBe(container);
    fireEvent.click(screen.getByRole("button"));
    expect(container.querySelector(".sw-ripple")).toBeNull();
    preference.matches = false;
    act(() => {
      preference.dispatchEvent(new Event("change"));
    });
    fireEvent.click(screen.getByRole("button"));
    expect(container.querySelector(".sw-ripple")).toBeInTheDocument();
    preference.matches = true;
    act(() => {
      preference.dispatchEvent(new Event("change"));
    });
    expect(container.querySelector(".sw-ripple")).toBeNull();
  } finally {
    vi.unstubAllGlobals();
  }
});

describe("运行时切换减少动效", () => {
  afterEach(() => vi.unstubAllGlobals());

  function systemMotion(matches: boolean) {
    const media = Object.assign(new EventTarget(), { matches });
    vi.stubGlobal("matchMedia", () => media);
    return (reduce: boolean) =>
      act(() => {
        media.matches = reduce;
        media.dispatchEvent(new Event("change"));
      });
  }

  it("Checkbox 切换系统偏好时沿用同一个控件，恢复后重新播放勾选弹簧", async () => {
    const reduce = systemMotion(false);
    render(
      <SwellMotionProvider>
        <Checkbox aria-label="同步" />
      </SwellMotionProvider>,
    );
    const box = screen.getByRole("checkbox");
    reduce(true);
    fireEvent.click(box);
    const icon = box.querySelector("svg")!.parentElement!;
    expect(icon.style.transform).not.toContain("scale(");
    fireEvent.click(box);
    await waitFor(() => expect(icon).not.toBeInTheDocument());
    reduce(false);
    fireEvent.click(box);
    const animated = box.querySelector("svg")!.parentElement!;
    expect(animated.style.transform).toContain("scale(");
    await waitFor(() => expect(animated.style.transform).toBe("none"));
    expect(screen.getByRole("checkbox")).toBe(box);
  });

  it("Button 和 RippleButton 关闭位移、模糊与波纹，恢复后重新启用", async () => {
    const reduce = systemMotion(false);
    function example(loading = false) {
      return (
        <SwellMotionProvider>
          <Button loading={loading}>普通</Button>
          <RippleButton loading={loading}>扩散</RippleButton>
        </SwellMotionProvider>
      );
    }
    const { rerender } = render(example());
    const wave = screen.getByText("扩散").parentElement!;
    const labels = [screen.getByText("普通"), screen.getByText("扩散")];
    reduce(true);
    fireEvent.click(wave);
    expect(wave.querySelector(".sw-ripple")).toBeNull();
    rerender(example(true));
    await waitFor(() => expect(labels[0]).toHaveStyle({ opacity: "0" }));
    for (const label of labels) {
      expect(label.style.transform).not.toMatch(/translate|scale|rotate/);
      expect(label.style.filter).toBe("blur(0px)");
    }
    rerender(example());
    await waitFor(() => expect(labels[0]).toHaveStyle({ opacity: "1" }));
    reduce(false);
    fireEvent.click(wave);
    expect(wave.querySelector(".sw-ripple")).toBeInTheDocument();
    rerender(example(true));
    await waitFor(() => {
      for (const label of labels) {
        expect(label.style.transform).toContain("scale");
        expect(label.style.filter).not.toBe("blur(0px)");
      }
    });
    reduce(true);
    await waitFor(() => {
      expect(labels[0].style.transform).not.toMatch(/translate|scale/);
      expect(labels[0].style.filter).toBe("blur(0px)");
    });
  });

  it("按住按钮时开启减少动效会复位，关闭后可再次按压", async () => {
    const reduce = systemMotion(false);
    render(
      <SwellMotionProvider>
        <RippleButton>按压</RippleButton>
      </SwellMotionProvider>,
    );
    const button = screen.getByRole("button");
    fireEvent.pointerDown(button);
    await waitFor(() => expect(button.style.transform).toContain("scale"));
    reduce(true);
    await waitFor(() =>
      expect(button.style.transform).not.toMatch(/translate|scale/),
    );
    fireEvent.pointerUp(button);
    fireEvent.pointerDown(button);
    await act(async () => {
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
    });
    expect(button.style.transform).not.toMatch(/translate|scale/);
    fireEvent.pointerUp(button);
    reduce(false);
    fireEvent.pointerDown(button);
    await waitFor(() => expect(button.style.transform).toContain("scale"));
    fireEvent.pointerUp(button);
  });

  it("Input 从减少动效恢复后可触发抖动，再开启时立即复位且不丢失焦点和输入值", async () => {
    const reduce = systemMotion(true);
    function example(error = false) {
      return (
        <SwellMotionProvider>
          <Input error={error} />
        </SwellMotionProvider>
      );
    }
    const { rerender } = render(example());
    const field = screen.getByRole("textbox");
    const frame = field.parentElement!;
    field.focus();
    fireEvent.change(field, { target: { value: "保留" } });
    reduce(false);
    rerender(example(true));
    await waitFor(() => expect(frame.style.transform).toContain("translateX"), {
      interval: 10,
    });
    reduce(true);
    await waitFor(() => expect(frame.style.transform).toBe("none"));
    expect(field).toHaveFocus();
    expect(field).toHaveValue("保留");
  });
});
