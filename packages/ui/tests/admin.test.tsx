import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import {
  Alert,
  AlertTitle,
  AlertDescription,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Combobox,
  DataTable,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Form,
  Input,
  Pagination,
  Select,
  SelectTrigger,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarProvider,
  SidebarTrigger,
  Skeleton,
  SwellMotionProvider,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  type DataTableColumn,
} from "../src/admin.js";
afterEach(() => vi.unstubAllGlobals());

const data = [
  { id: "a", count: 12 },
  { id: "b", count: 3 },
];
const columns: DataTableColumn<(typeof data)[number]>[] = [
  {
    key: "amount",
    field: "count",
    title: "数量",
    sortable: true,
    width: 80,
    align: "right",
  },
  { key: "label", title: "编号", cell: (row) => <strong>{row.id}</strong> },
];
it("DataTable 非受控排序和半选跟随行标识，全选仅改变当前页", () => {
  const onChange = vi.fn();
  render(
    <DataTable
      columns={columns}
      data={data}
      selectable
      defaultSelectedKeys={["other"]}
      onSelectedKeysChange={onChange}
    />,
  );
  const all = screen.getByLabelText("全选当前页");
  fireEvent.click(screen.getByLabelText("选择第 1 行"));
  expect(all).toBePartiallyChecked();
  const sort = screen.getByRole("button", { name: "数量" });
  fireEvent.click(sort);
  expect(screen.getByLabelText("选择第 2 行")).toBeChecked();
  expect(screen.getAllByRole("cell")[1]).toHaveTextContent("3");
  expect(sort.parentElement).toHaveAttribute("aria-sort", "ascending");
  fireEvent.click(sort);
  expect(sort.parentElement).toHaveAttribute("aria-sort", "descending");
  fireEvent.click(all);
  expect(all).toBeChecked();
  expect(onChange).toHaveBeenLastCalledWith(["other", "a", "b"]);
  fireEvent.click(all);
  expect(onChange).toHaveBeenLastCalledWith(["other"]);
  expect(data[0].id).toBe("a");
});
it("DataTable 受控分支等待宿主更新，加载和空态互斥", () => {
  const onSortChange = vi.fn();
  const props = {
    columns,
    data,
    sort: null,
    onSortChange,
    selectable: true,
    selectedKeys: [],
    empty: "无内容",
  };
  const { rerender, container } = render(<DataTable {...props} />);
  fireEvent.click(screen.getByText("数量"));
  expect(onSortChange).toHaveBeenCalledWith({
    key: "amount",
    direction: "asc",
  });
  expect(screen.getAllByRole("cell")[1]).toHaveTextContent("12");
  fireEvent.click(screen.getByLabelText("全选当前页"));
  expect(screen.getByLabelText("选择第 1 行")).not.toBeChecked();
  rerender(<DataTable {...props} data={[]} loading skeletonRows={2} />);
  expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
  expect(screen.getByLabelText("全选当前页")).toBeDisabled();
  expect(container.querySelectorAll(".sw-skeleton")).toHaveLength(6);
  expect(screen.queryByText("无内容")).toBeNull();
  rerender(<DataTable {...props} data={[]} />);
  expect(screen.getByText("无内容")).toHaveAttribute("colspan", "3");
});
it("Pagination 折叠长页码，在首页、末页和空列表禁用越界操作", () => {
  const props = { page: 10, total: 199, pageSize: 10, onPageChange: vi.fn() };
  const { rerender } = render(<Pagination {...props} />);
  expect(screen.getAllByText("…")).toHaveLength(2);
  expect(screen.getByLabelText("第 10 页")).toHaveAttribute(
    "aria-current",
    "page",
  );
  fireEvent.click(screen.getByLabelText("下一页"));
  expect(props.onPageChange).toHaveBeenCalledWith(11);
  fireEvent.click(screen.getByLabelText("第 1 页"));
  expect(props.onPageChange).toHaveBeenCalledWith(1);
  rerender(<Pagination {...props} page={20} />);
  expect(screen.getByLabelText("下一页")).toBeDisabled();
  rerender(<Pagination {...props} total={0} />);
  expect(screen.getByLabelText("上一页")).toBeDisabled();
  expect(screen.getByLabelText("下一页")).toBeDisabled();
});

const options = [
  { label: "停用", value: "x", disabled: true },
  { label: "甲", value: "a" },
  { label: "乙", value: "b" },
];
it.each([
  ["Input", <Input />],
  ["Textarea", <Textarea />],
  ["Select", <Select options={options} />],
  [
    "SelectTrigger",
    <Select>
      <SelectTrigger>选择</SelectTrigger>
    </Select>,
  ],
  ["Combobox", <Combobox options={options} />],
] as const)("Field 关联 %s 描述及动态错误", (_, control) => {
  const view = (invalid: boolean) => (
    <Form>
      <Field id="title">
        <FieldLabel>标题</FieldLabel>
        {control}
        <FieldDescription>帮助</FieldDescription>
        {invalid && (
          <div>
            <FieldError>错误</FieldError>
          </div>
        )}
      </Field>
    </Form>
  );
  const { rerender } = render(view(true));
  const input = screen.getByLabelText("标题");
  expect(input.id).toBe("title");
  expect(input).toHaveAccessibleDescription("帮助 错误");
  expect(input).toHaveAttribute("aria-invalid", "true");
  rerender(view(false));
  expect(input).toHaveAccessibleDescription("帮助");
  expect(input).toHaveAttribute("aria-invalid", "false");
});
it("Field 保留自定义 id 和外部描述", () => {
  render(
    <>
      <span id="external">外部</span>
      <Field>
        <FieldLabel>输入</FieldLabel>
        <Input id="custom" aria-describedby="external" />
        <FieldDescription>内部</FieldDescription>
      </Field>
    </>,
  );
  expect(screen.getByLabelText("输入").id).toBe("custom");
  expect(screen.getByLabelText("输入")).toHaveAccessibleDescription(
    "外部 内部",
  );
});
it("Combobox 单选过滤、跳过禁用项、键盘环绕、清除和 Esc", async () => {
  const change = vi.fn();
  render(<Combobox options={options} surface="glass" onValueChange={change} />);
  const input = screen.getByRole("combobox");
  fireEvent.keyDown(input, { key: "ArrowDown" });
  expect(screen.getByRole("listbox")).toHaveAttribute("data-surface", "glass");
  expect(input).toHaveAttribute(
    "aria-activedescendant",
    screen.getByText("甲").id,
  );
  fireEvent.keyDown(input, { key: "ArrowUp" });
  fireEvent.keyDown(input, { key: "Enter" });
  expect(change).toHaveBeenCalledWith("b");
  expect(input).toHaveValue("乙");
  expect(input).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(screen.getByLabelText("清空选择"));
  expect(change).toHaveBeenCalledWith("");
  fireEvent.change(input, { target: { value: "未知" } });
  await waitFor(() => expect(screen.getByText("无匹配结果")).toBeVisible());
  fireEvent.keyDown(input, { key: "Escape" });
  expect(screen.queryByRole("listbox")).toBeNull();
});
it("Combobox 多选保持展开、再次选择移除，表单提交实际值", () => {
  render(
    <Form aria-label="筛选">
      <Combobox name="owner" multiple options={options} />
    </Form>,
  );
  const input = screen.getByRole("combobox");
  fireEvent.click(input);
  for (const name of ["甲", "乙", "甲"])
    fireEvent.click(screen.getByText(name));
  expect(screen.getByRole("listbox")).toHaveAttribute(
    "aria-multiselectable",
    "true",
  );
  expect(screen.getByText("乙")).toHaveAttribute("aria-selected", "true");
  expect(
    new FormData(screen.getByRole("form") as HTMLFormElement).getAll("owner"),
  ).toEqual(["b"]);
  fireEvent.keyDown(input, { key: "Escape" });
  expect(input).toHaveValue("乙");
});
it("Tabs 跳过禁用项并联动焦点和面板，减弱动效下 Skeleton 停止闪烁", () => {
  const { container } = render(
    <SwellMotionProvider reducedMotion="always">
      <Tabs defaultValue="a">
        <TabsList aria-label="详情">
          <TabsTrigger value="a">甲</TabsTrigger>
          <TabsTrigger value="b" disabled>
            乙
          </TabsTrigger>
          <TabsTrigger value="c">丙</TabsTrigger>
        </TabsList>
        <TabsContent value="a">正文</TabsContent>
        <TabsContent value="c">
          <Skeleton />
          <Skeleton variant="circle" />
          <Skeleton variant="text" />
        </TabsContent>
      </Tabs>
    </SwellMotionProvider>,
  );
  fireEvent.keyDown(screen.getByText("甲"), { key: "ArrowRight" });
  expect(screen.getByText("丙")).toHaveFocus();
  const panel = screen.getByRole("tabpanel", { name: "丙" });
  expect(screen.getByText("丙")).toHaveAttribute("aria-controls", panel.id);
  expect(screen.getByText("正文")).not.toBeVisible();
  expect(panel.querySelectorAll(".sw-skeleton")).toHaveLength(3);
  expect(container.querySelector('[class*="animate-pulse"]')).toBeNull();
  fireEvent.keyDown(screen.getByText("丙"), { key: "Home" });
  expect(screen.getByText("甲")).toHaveFocus();
});
it("Alert 可关闭，Breadcrumb 标记当前页并隐藏分隔符", () => {
  const close = vi.fn();
  render(
    <>
      <Alert variant="destructive" closable onClose={close}>
        <AlertTitle>异常</AlertTitle>
        <AlertDescription>重试</AlertDescription>
      </Alert>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">首页</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator>/</BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbPage>当前</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </>,
  );
  expect(screen.getByRole("alert")).toHaveTextContent("异常重试");
  fireEvent.click(screen.getByLabelText("关闭提示"));
  expect(close).toHaveBeenCalledOnce();
  expect(screen.queryByRole("alert")).toBeNull();
  expect(
    within(screen.getByRole("navigation", { name: "面包屑" })).getByRole(
      "link",
    ),
  ).toHaveAttribute("href", "/");
  expect(screen.getByText("当前")).toHaveAttribute("aria-current", "page");
  expect(screen.getByText("/")).toHaveAttribute("aria-hidden", "true");
});
const sidebar = (
  <SidebarProvider>
    <SidebarTrigger />
    <Sidebar>
      <SidebarHeader>标题</SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarItem icon={<svg />}>首页</SidebarItem>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>版本</SidebarFooter>
    </Sidebar>
  </SidebarProvider>
);
it("Sidebar 桌面折叠保留图标和可访问名称", () => {
  render(sidebar);
  fireEvent.click(screen.getByLabelText("收起侧边栏"));
  expect(screen.getByRole("complementary")).toHaveAttribute(
    "data-collapsed",
    "true",
  );
  expect(screen.getByRole("button", { name: "首页" })).toBeVisible();
  fireEvent.click(screen.getByLabelText("展开侧边栏"));
  expect(screen.getByText("标题")).toBeVisible();
});
it("Sidebar 窄屏使用抽屉，Esc 关闭", async () => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("768px"),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  render(
    <SwellMotionProvider reducedMotion="always">{sidebar}</SwellMotionProvider>,
  );
  expect(screen.queryByRole("complementary")).toBeNull();
  fireEvent.click(screen.getByLabelText("展开侧边栏"));
  await waitFor(() =>
    expect(screen.getByRole("dialog", { name: "侧边导航" })).toBeVisible(),
  );
  fireEvent.keyDown(document, { key: "Escape" });
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});
