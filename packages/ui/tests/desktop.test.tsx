import { createRef } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, it, expect, vi } from "vitest";
import {
  Command,
  CommandInput,
  CommandDialog,
  CommandGroup,
  CommandItem,
  CommandEmpty,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
  Tree,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
  ScrollArea,
  SwellMotionProvider,
} from "../src/desktop.js";

afterEach(() => {
  vi.unstubAllGlobals();
});

const key = (element: Element, key: string) =>
  fireEvent.keyDown(element, { key });
it("命令跨组循环高亮，过滤关键字和文本并跳过禁用项与输入法确认", () => {
  const select = vi.fn();
  render(
    <Command surface="glass">
      <CommandInput />
      <CommandList>
        <CommandEmpty>无匹配</CommandEmpty>
        <CommandGroup heading="编辑">
          <CommandItem value="copy" onSelect={select}>
            复制<CommandShortcut>⌘C</CommandShortcut>
          </CommandItem>
          <CommandItem value="undo" disabled onSelect={select}>
            撤销
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="文件">
          <CommandItem value="save" keywords={["store"]} onSelect={select}>
            保存
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>,
  );
  const input = screen.getByRole("combobox");
  const save = screen.getByRole("option", { name: "保存" });
  save.scrollIntoView = vi.fn();
  key(input, "ArrowDown");
  expect(input).toHaveAttribute("aria-activedescendant", save.id);
  expect(save.scrollIntoView).toHaveBeenCalledWith({ block: "nearest" });
  key(input, "ArrowUp");
  expect(save).toHaveAttribute("aria-selected", "false");
  key(input, "ArrowUp");
  expect(save).toHaveAttribute("aria-selected", "true");
  fireEvent.click(screen.getByText("撤销"));
  fireEvent.keyDown(input, { key: "Enter", isComposing: true });
  expect(select).not.toHaveBeenCalled();
  fireEvent.change(input, { target: { value: "STORE 存" } });
  expect(screen.getAllByRole("option")).toEqual([save]);
  expect(screen.queryByRole("group", { name: "编辑" })).toBeNull();
  key(input, "Enter");
  expect(select).toHaveBeenCalledWith("save");
  fireEvent.change(input, { target: { value: "xyz" } });
  expect(screen.getByRole("status")).toHaveTextContent("无匹配");
  expect(input).not.toHaveAttribute("aria-activedescendant");
  key(input, "Enter");
  expect(select).toHaveBeenCalledTimes(1);
});
it.each(["ctrlKey", "metaKey"])(
  "命令弹窗支持 %s、减弱动效与焦点回归，可禁用快捷键",
  async (modifier) => {
    const view = (shortcut: boolean) => (
      <SwellMotionProvider reducedMotion="always">
        <button>原焦点</button>
        <CommandDialog shortcut={shortcut} surface="frosted">
          <CommandInput />
          <CommandList>
            <CommandItem value="open">打开</CommandItem>
          </CommandList>
        </CommandDialog>
      </SwellMotionProvider>
    );
    const { rerender } = render(view(false));
    const previous = screen.getByRole("button");
    previous.focus();
    const press = () =>
      fireEvent.keyDown(document, { key: "k", [modifier]: true });
    press();
    expect(screen.queryByRole("dialog")).toBeNull();
    rerender(view(true));
    press();
    expect(screen.getByRole("dialog")).toHaveAttribute(
      "data-surface",
      "frosted",
    );
    const input = screen.getByRole("combobox");
    expect(input).toHaveFocus();
    key(input, "Enter");
    await waitFor(() => expect(previous).toHaveFocus());
    expect(screen.queryByRole("dialog")).toBeNull();
  },
);

it("三栏按相邻边界限制键盘和指针拖动，松手后停止", () => {
  vi.stubGlobal("PointerEvent", MouseEvent);
  const { container } = render(
    <ResizablePanelGroup>
      <ResizablePanel defaultSize={25} minSize={15} maxSize={60} />
      <ResizableHandle />
      <ResizablePanel minSize={40} maxSize={58} />
      <ResizableHandle />
      <ResizablePanel defaultSize={25} />
    </ResizablePanelGroup>,
  );
  const [first, second] = screen.getAllByRole("separator");
  expect(first).toHaveAttribute("aria-valuemin", "17");
  expect(first).toHaveAttribute("aria-valuemax", "35");
  key(first, "ArrowRight");
  expect(first).toHaveAttribute("aria-valuenow", "26");
  expect(second).toHaveAttribute("aria-valuenow", "49");
  first.setPointerCapture = vi.fn();
  container
    .querySelectorAll("[data-resizable-panel]")
    .forEach((panel) =>
      vi
        .spyOn(panel, "getBoundingClientRect")
        .mockReturnValue(new DOMRect(0, 0, 100, 100)),
    );
  fireEvent.pointerDown(first, { button: 0, clientX: 100 });
  fireEvent.pointerMove(first, { clientX: 115 });
  expect(first).toHaveAttribute("aria-valuenow", "31");
  fireEvent.pointerMove(first, { clientX: 200 });
  expect(first).toHaveAttribute("aria-valuenow", "35");
  fireEvent.pointerMove(first, { clientX: 0 });
  expect(first).toHaveAttribute("aria-valuenow", "17");
  fireEvent.pointerUp(first);
  fireEvent.pointerMove(first, { clientX: 50 });
  expect(first).toHaveAttribute("aria-valuenow", "17");
});
it("纵向分栏纠正越界默认值，仅响应上下键", () => {
  render(
    <ResizablePanelGroup direction="vertical">
      <ResizablePanel defaultSize={10} minSize={20} />
      <ResizableHandle />
      <ResizablePanel />
    </ResizablePanelGroup>,
  );
  const handle = screen.getByRole("separator");
  expect(handle).toHaveAttribute("aria-orientation", "horizontal");
  key(handle, "ArrowRight");
  expect(handle).toHaveAttribute("aria-valuenow", "20");
  key(handle, "ArrowDown");
  expect(handle).toHaveAttribute("aria-valuenow", "21");
  key(handle, "ArrowUp");
  expect(handle).toHaveAttribute("aria-valuenow", "20");
});
const items = [
  {
    id: "src",
    label: "源码",
    icon: <svg />,
    children: [{ id: "app", label: "应用" }],
  },
  { id: "docs", label: "文档" },
];
it("树按可见层级展开、进入、返回、收起并独立单选", () => {
  render(<Tree items={items} />);
  const [root, docs] = screen.getAllByRole("treeitem");
  key(root, "ArrowRight");
  const child = screen.getByRole("treeitem", { name: "应用" });
  expect(child).toHaveAttribute("aria-level", "2");
  key(root, "ArrowRight");
  expect(child).toHaveFocus();
  key(child, "Enter");
  expect(child).toHaveAttribute("aria-selected", "true");
  key(child, "ArrowDown");
  expect(docs).toHaveFocus();
  key(docs, " ");
  expect(docs).toHaveAttribute("aria-selected", "true");
  expect(child).toHaveAttribute("aria-selected", "false");
  key(docs, "ArrowUp");
  expect(child).toHaveFocus();
  key(child, "ArrowLeft");
  expect(root).toHaveFocus();
  key(root, "ArrowLeft");
  expect(root).toHaveAttribute("aria-expanded", "false");
  expect(child).not.toBeInTheDocument();
});
it("树受控模式仅通知宿主，等待新值", () => {
  const expand = vi.fn(),
    select = vi.fn();
  render(
    <Tree
      items={items}
      expanded={[]}
      onExpandedChange={expand}
      value="src"
      onValueChange={select}
    />,
  );
  const [root, docs] = screen.getAllByRole("treeitem");
  fireEvent.click(root);
  fireEvent.click(docs);
  expect(expand).toHaveBeenCalledWith(["src"]);
  expect(select).toHaveBeenCalledWith("docs");
  expect(root).toHaveAttribute("aria-expanded", "false");
  expect(root).toHaveAttribute("aria-selected", "true");
});
it("工具栏只有一个 Tab 入口，跨分组跳过禁用按钮，动态禁用时重新分配", () => {
  const view = (disabled: boolean) => (
    <Toolbar surface="glass">
      <ToolbarGroup>
        <ToolbarButton active>编辑</ToolbarButton>
        <ToolbarButton disabled>保存</ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarButton disabled={disabled}>关闭</ToolbarButton>
    </Toolbar>
  );
  const { rerender } = render(view(false));
  const [edit, save, close] = screen.getAllByRole("button");
  expect(screen.getByRole("toolbar")).toHaveAttribute("data-surface", "glass");
  expect(edit).toHaveAttribute("aria-pressed", "true");
  expect([edit.tabIndex, save.tabIndex, close.tabIndex]).toEqual([0, -1, -1]);
  key(edit, "ArrowRight");
  expect(close).toHaveFocus();
  key(close, "ArrowLeft");
  expect(edit).toHaveFocus();
  key(edit, "ArrowLeft");
  expect([edit.tabIndex, save.tabIndex, close.tabIndex]).toEqual([-1, -1, 0]);
  rerender(view(true));
  expect(edit.tabIndex).toBe(0);
});
it("滚动区保留原视口和滚动回调，支持横向与双向切换", () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  const ref = createRef<HTMLDivElement>();
  const scroll = vi.fn();
  const view = (orientation?: "horizontal" | "both") => (
    <ScrollArea
      type="always"
      orientation={orientation}
      viewportRef={ref}
      onScroll={scroll}
    >
      内容
    </ScrollArea>
  );
  const { container, rerender } = render(view());
  const axes = () =>
    Array.from(
      container.querySelectorAll<HTMLElement>(".sw-scrollbar"),
      (n) => n.dataset.orientation,
    );
  const viewport = ref.current!;
  expect(axes()).toEqual(["vertical"]);
  rerender(view("horizontal"));
  expect(axes()).toEqual(["horizontal"]);
  expect(viewport.style.overflowX).toBe("scroll");
  expect(viewport.style.overflowY).toBe("hidden");
  rerender(view("both"));
  expect(ref.current).toBe(viewport);
  expect(axes()).toEqual(["vertical", "horizontal"]);
  fireEvent.scroll(viewport);
  expect(scroll).toHaveBeenCalledTimes(1);
});
