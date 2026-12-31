import { createRef } from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
  AlertDialogPortal,
  AlertDialogOverlay,
  Badge,
  Button,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  PopoverClose,
  RadioGroup,
  RadioGroupItem,
  ScrollArea,
  Select,
  Separator,
  SwellMotionProvider,
  Textarea,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../src/index.js";

beforeEach(() => {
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

it("紧凑控件保留插槽，显式 aria-busy 覆盖 loading 但不解除禁用", () => {
  const view = (busy?: boolean) => (
    <>
      <Button size="xs" aria-busy={busy} loading>
        同步
      </Button>
      <Input size="xs" prefix="@" suffix=".md" defaultValue="note" clearable />
      <Select
        size="xs"
        defaultValue="note"
        options={[{ value: "note", label: "笔记" }]}
      />
    </>
  );
  const { container, rerender } = render(view(false));
  const button = container.querySelector(".sw-button")!;
  expect(button).toHaveAttribute("aria-busy", "false");
  expect(button).toBeDisabled();
  expect(button.querySelector(".sw-button-content")).toHaveTextContent("同步");
  expect(button.querySelector(".sw-button-feedback")).toBeInTheDocument();
  expect(container.querySelector(".sw-input-field")).toBe(
    screen.getByRole("textbox"),
  );
  for (const selector of [
    ".sw-input-prefix",
    ".sw-input-clear",
    ".sw-input-suffix",
    ".sw-select-value",
    ".sw-select-icon",
  ])
    expect(container.querySelector(selector)).toBeInTheDocument();
  expect(container.querySelectorAll('[data-size="xs"]')).toHaveLength(3);
  rerender(view());
  expect(button).toHaveAttribute("aria-busy", "true");
  rerender(<Button aria-busy>上传</Button>);
  expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
});

const layers = {
  Dialog: (open: boolean, skip: boolean) => (
    <Dialog open={open}>
      <DialogTrigger>打开</DialogTrigger>
      <DialogContent surface="glass" disableExitAnimation={skip}>
        <DialogTitle>确认</DialogTitle>
        <DialogDescription>详情</DialogDescription>
      </DialogContent>
    </Dialog>
  ),
  Drawer: (open: boolean, skip: boolean) => (
    <Drawer open={open}>
      <DrawerTrigger>打开</DrawerTrigger>
      <DrawerContent surface="glass" disableExitAnimation={skip}>
        <DialogTitle>抽屉</DialogTitle>
        <DialogDescription>详情</DialogDescription>
      </DrawerContent>
    </Drawer>
  ),
  AlertDialog: (open: boolean, skip: boolean) => (
    <AlertDialog open={open}>
      <AlertDialogTrigger>打开</AlertDialogTrigger>
      <AlertDialogContent surface="glass" disableExitAnimation={skip}>
        <AlertDialogTitle>确认</AlertDialogTitle>
        <AlertDialogDescription>详情</AlertDialogDescription>
        <AlertDialogCancel>取消</AlertDialogCancel>
      </AlertDialogContent>
    </AlertDialog>
  ),
  Popover: (open: boolean, skip: boolean) => (
    <Popover open={open}>
      <PopoverTrigger>打开</PopoverTrigger>
      <PopoverContent
        surface="glass"
        aria-label="详情"
        disableExitAnimation={skip}
      >
        详情
      </PopoverContent>
    </Popover>
  ),
  Select: (open: boolean, skip: boolean) => (
    <Select
      open={open}
      surface="glass"
      disableExitAnimation={skip}
      options={[{ label: "笔记", value: "one" }]}
    />
  ),
  DropdownMenu: (open: boolean, skip: boolean) => (
    <DropdownMenu open={open}>
      <DropdownMenuTrigger>打开</DropdownMenuTrigger>
      <DropdownMenuContent surface="glass" disableExitAnimation={skip}>
        <DropdownMenuItem>菜单</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  ContextMenu: (open: boolean, skip: boolean) => (
    <ContextMenu open={open}>
      <ContextMenuTrigger tabIndex={0}>打开</ContextMenuTrigger>
      <ContextMenuContent surface="glass" disableExitAnimation={skip}>
        <ContextMenuItem>菜单</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
  Tooltip: (open: boolean, skip: boolean) => (
    <TooltipProvider>
      <Tooltip open={open}>
        <TooltipTrigger>打开</TooltipTrigger>
        <TooltipContent surface="glass" disableExitAnimation={skip}>
          详情
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ),
};
it.each([
  ["Popover", "popover", "bottom"],
  ["DropdownMenu", "dropdown-menu", "bottom"],
  ["ContextMenu", "context-menu", "right"],
  ["Tooltip", "tooltip", "top"],
] as const)(
  "%s 采用 Radix 的定位原点，减弱动效和禁用退场时直接落位",
  (name, prefix, side) => {
    const view = layers[name];
    const renderPanel = (reduced: boolean, skip: boolean) => (
      <SwellMotionProvider reducedMotion={reduced ? "always" : "never"}>
        {view(true, skip)}
      </SwellMotionProvider>
    );
    const { unmount } = render(renderPanel(false, false));
    const panel = document.querySelector<HTMLElement>(".sw-floating")!;
    expect(panel).toHaveAttribute("data-side", side);
    const origin = "--radix-" + prefix + "-content-transform-origin";
    expect(panel).toHaveClass("swell:origin-[var(" + origin + ")]");
    expect(panel.style.getPropertyValue(origin)).toBe(
      "var(--radix-popper-transform-origin)",
    );
    expect(panel.style.getPropertyValue("--sw-layer-offset")).toBe("4px");
    expect(panel.style.transform).toContain("scale(0.96)");
    unmount();
    for (const skip of [false, true]) {
      const result = render(renderPanel(!skip, skip));
      const quiet = document.querySelector<HTMLElement>(".sw-floating")!;
      expect(quiet.style.getPropertyValue("--sw-layer-offset")).toBe("0px");
      expect(quiet.style.transform).toBe("none");
      result.unmount();
    }
  },
);

it.each(Object.entries(layers))(
  "%s 失活当帧卸载浮层，清理遮罩及指针锁，复用路由可再次打开",
  async (_, view) => {
    const route = (open: boolean, skip: boolean) => (
      <>
        {view(open, skip)}
        <button>新路由</button>
      </>
    );
    const { rerender, container } = render(route(false, false));
    const trigger = container.querySelector<HTMLElement>("button,[tabindex]")!;
    act(() => trigger.focus());
    rerender(route(true, false));
    const selector = ".sw-layer";
    await waitFor(() =>
      expect(document.querySelector(selector)).toBeInTheDocument(),
    );
    const panel = document.querySelector(selector)!;
    expect(panel).toHaveClass(
      "swell:backdrop-blur-xl",
      "swell:backdrop-saturate-180",
    );
    expect(panel).toHaveAttribute("data-surface", "glass");
    rerender(route(false, true));
    const next = screen.getByText("新路由");
    act(() => next.focus());
    expect(panel).not.toBeInTheDocument();
    expect(
      document.querySelector(
        "[data-radix-popper-content-wrapper],.swell\\:bg-sw-scrim,[inert]",
      ),
    ).toBeNull();
    expect(document.body.style.pointerEvents).not.toBe("none");
    // 关闭后可立即清除失活标志。等待 Radix 延迟恢复的宏任务与下一帧。
    rerender(route(false, false));
    expect(document.querySelector(selector)).toBeNull();
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
      await new Promise(requestAnimationFrame);
    });
    expect(next).toHaveFocus();
    rerender(route(true, false));
    expect(document.querySelector(selector)).toBeInTheDocument();
  },
);

it.each([false, true])(
  "Popover modal=%s 两帧内重开后聚焦首个可用控件，空面板回退容器",
  async (modal) => {
    const ref = createRef<HTMLDivElement>();
    const view = (open: boolean, empty = false) => (
      <Popover open={open} modal={modal}>
        <PopoverTrigger>打开</PopoverTrigger>
        <PopoverContent ref={ref} aria-label="工具">
          <button disabled>不可用</button>
          {!empty && <input aria-label="搜索" />}
        </PopoverContent>
      </Popover>
    );
    const { rerender } = render(view(true));
    const panel = await screen.findByRole("dialog");
    await waitFor(() => expect(panel.style.transform).toBe("none"));
    for (const empty of [false, true]) {
      rerender(view(false));
      expect(panel).toHaveAttribute("inert");
      // JSDOM 不会像浏览器一样自动移出 inert 子树的焦点。
      act(() => {
        (document.activeElement as HTMLElement)?.blur();
      });
      await act(async () => {
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
      });
      rerender(view(true, empty));
      expect(ref.current).toBe(panel);
      expect(panel).not.toHaveAttribute("inert");
      expect(empty ? panel : screen.getByRole("textbox")).toHaveFocus();
    }
  },
);

it("AlertDialog 取消退场时优先聚焦取消按钮，缺失时退回面板", async () => {
  const view = (open: boolean, cancel = true) => (
    <AlertDialog open={open}>
      <AlertDialogTrigger>打开</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>确认</AlertDialogTitle>
        <AlertDialogDescription>移除记录</AlertDialogDescription>
        <AlertDialogAction>删除</AlertDialogAction>
        {cancel && (
          <AlertDialogCancel asChild>
            <Button>取消</Button>
          </AlertDialogCancel>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
  const { rerender } = render(view(true));
  const panel = await screen.findByRole("alertdialog");
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "取消" })).toHaveFocus(),
  );
  for (const cancel of [true, false]) {
    rerender(view(false));
    expect(panel).toHaveAttribute("inert");
    rerender(view(true, cancel));
    expect(screen.getByRole("alertdialog")).toBe(panel);
    expect(
      cancel ? screen.getByRole("button", { name: "取消" }) : panel,
    ).toHaveFocus();
  }
});

it.each([true, false])(
  "关闭当帧提供显式 onCloseAutoFocus 时由宿主决定是否阻止恢复 %s",
  async (prevent) => {
    const handler = vi.fn((event: Event) => {
      if (prevent) event.preventDefault();
    });
    const view = (open: boolean) => (
      <>
        <Popover open={open}>
          <PopoverTrigger>打开</PopoverTrigger>
          <PopoverContent
            aria-label="编辑"
            disableExitAnimation={!open}
            onCloseAutoFocus={open ? undefined : handler}
          >
            <button>内容</button>
          </PopoverContent>
        </Popover>
        <button>新路由</button>
      </>
    );
    const { rerender } = render(view(true));
    await screen.findByRole("dialog");
    rerender(view(false));
    const next = screen.getByText("新路由");
    next.focus();
    await waitFor(() => expect(handler).toHaveBeenCalledOnce());
    expect(prevent ? next : screen.getByText("打开")).toHaveFocus();
  },
);

it("立即卸载后同步重挂 Popover，旧面板的延迟回调不影响新焦点", async () => {
  const view = (open: boolean) => (
    <Popover open={open}>
      <PopoverTrigger>打开</PopoverTrigger>
      <PopoverContent aria-label="编辑" disableExitAnimation={!open}>
        <input aria-label="摘要" />
      </PopoverContent>
    </Popover>
  );
  const { rerender } = render(view(true));
  const previous = await screen.findByRole("textbox");
  rerender(view(false));
  rerender(view(true));
  const next = screen.getByRole("textbox");
  expect(next).not.toBe(previous);
  expect(next).toHaveFocus();
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  expect(next).toHaveFocus();
});

it("Select 跳过退场后保留原生表单值和选中项文案", async () => {
  const view = (open: boolean) => (
    <form>
      <Select
        open={open}
        name="view"
        disableExitAnimation
        defaultValue="one"
        options={[{ value: "one", label: "列表" }]}
      />
    </form>
  );
  const { container, rerender } = render(view(true));
  await screen.findByRole("listbox");
  rerender(view(false));
  expect(screen.queryByRole("listbox")).toBeNull();
  expect(screen.getByRole("combobox")).toHaveTextContent("列表");
  expect(new FormData(container.querySelector("form")!).get("view")).toBe(
    "one",
  );
});

it("Popover 普通退场禁止旧操作，路由失活可以打断退场", async () => {
  const click = vi.fn();
  const view = (skip: boolean) => (
    <Popover defaultOpen>
      <PopoverTrigger>打开</PopoverTrigger>
      <PopoverContent
        aria-label="详情"
        surface="frosted"
        disableExitAnimation={skip}
      >
        <PopoverClose>关闭</PopoverClose>
        <button onClick={click}>提交</button>
      </PopoverContent>
    </Popover>
  );
  const { rerender } = render(view(false));
  const panel = await screen.findByRole("dialog");
  expect(panel).toHaveAttribute("data-surface", "frosted");
  const submit = screen.getByText("提交");
  fireEvent.click(screen.getByText("关闭"));
  expect(panel).toHaveAttribute("inert");
  submit.click();
  expect(click).not.toHaveBeenCalled();
  rerender(view(true));
  expect(panel).not.toBeInTheDocument();
});

it("显式 AlertDialogPortal 只挂一层遮罩，默认聚焦取消，退场时不能重复确认", async () => {
  const action = vi.fn();
  const { container } = render(
    <AlertDialog defaultOpen>
      <AlertDialogPortal>
        <AlertDialogOverlay data-testid="scrim" />
        <AlertDialogContent>
          <AlertDialogTitle>移除</AlertDialogTitle>
          <AlertDialogDescription>确认移除？</AlertDialogDescription>
          <AlertDialogCancel>取消</AlertDialogCancel>
          <AlertDialogAction onClick={action}>确认</AlertDialogAction>
        </AlertDialogContent>
      </AlertDialogPortal>
    </AlertDialog>,
  );
  const panel = await screen.findByRole("alertdialog");
  expect(container).not.toContainElement(panel);
  expect(panel).not.toHaveClass("sw-layer");
  expect(screen.getByTestId("scrim")).toBeInTheDocument();
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "取消" })).toHaveFocus(),
  );
  const confirm = screen.getByText("确认");
  fireEvent.click(confirm);
  expect(panel).toHaveAttribute("inert");
  confirm.click();
  expect(action).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(panel).not.toBeInTheDocument());
  expect(screen.queryByTestId("scrim")).toBeNull();
});

it("滚动事件和 viewportRef 指向真实视口，根节点 ref 独立", () => {
  const viewport = createRef<HTMLDivElement>();
  const root = createRef<HTMLDivElement>();
  const scroll = vi.fn();
  const { unmount } = render(
    <ScrollArea
      ref={root}
      viewportRef={viewport}
      onScroll={(event) => scroll(event.currentTarget.scrollTop)}
    >
      <Badge size="sm" variant="glass">
        同步
      </Badge>
      <Separator decorative={false} orientation="vertical" />
    </ScrollArea>,
  );
  expect(root.current).toContainElement(viewport.current);
  expect(viewport.current).toHaveAttribute("data-radix-scroll-area-viewport");
  viewport.current!.scrollTop = 88;
  fireEvent.scroll(viewport.current!);
  expect(scroll).toHaveBeenCalledWith(88);
  expect(screen.getByRole("separator")).toHaveAttribute(
    "aria-orientation",
    "vertical",
  );
  expect(screen.getByText("同步")).toHaveClass("sw-layer");
  unmount();
  expect(viewport.current).toBeNull();
});

it("动态切换减少动效保留文本、焦点和单选状态", async () => {
  const media = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal("matchMedia", () => media);
  const field = createRef<HTMLTextAreaElement>();
  const changed = vi.fn();
  const view = (error: boolean) => (
    <SwellMotionProvider>
      <Textarea ref={field} error={error} defaultValue="摘要" size="xs" />
      <RadioGroup defaultValue="a" onValueChange={changed}>
        <RadioGroupItem value="a" aria-label="A" />
        <RadioGroupItem value="b" aria-label="B" />
      </RadioGroup>
    </SwellMotionProvider>
  );
  const { rerender } = render(view(false));
  const area = screen.getByRole("textbox");
  expect(field.current).toBe(area);
  area.focus();
  fireEvent.change(area, { target: { value: "手记" } });
  rerender(view(true));
  expect(area).toHaveAttribute("aria-invalid", "true");
  await waitFor(() =>
    expect(area.parentElement!.style.transform).toContain("translateX"),
  );
  act(() => {
    media.matches = true;
    media.dispatchEvent(new Event("change"));
  });
  await waitFor(() => expect(area.parentElement!.style.transform).toBe("none"));
  expect(area).toHaveFocus();
  expect(area).toHaveValue("手记");
  const option = screen.getByRole("radio", { name: "B" });
  fireEvent.click(option);
  expect(changed).toHaveBeenCalledWith("b");
  expect(option).toBeChecked();
  await waitFor(() =>
    expect(option.querySelector(".sw-radio-dot")).toHaveStyle({ opacity: "1" }),
  );
  expect(
    option.querySelector<HTMLElement>(".sw-radio-dot")!.style.transform,
  ).not.toContain("scale(");
});
