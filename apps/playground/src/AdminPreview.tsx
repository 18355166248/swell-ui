import { useState, type Key } from "react";
import {
  AudioLines,
  CalendarClock,
  CheckCircle2,
  Files,
  Headphones,
  ListMusic,
  Search,
  Send,
} from "lucide-react";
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
  Button,
  Combobox,
  DataTable,
  Field,
  FieldLabel,
  Form,
  Input,
  Pagination,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarProvider,
  SidebarTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  type DataTableColumn,
  type DataTableSort,
} from "@swell/ui/admin";
import { useSite } from "./site/Controls.js";
import "./AdminPreview.css";

const sections = [
  { label: "全部节目", icon: ListMusic },
  { label: "已发布", icon: Send },
  { label: "待审核", icon: CalendarClock },
  { label: "草稿", icon: Files },
];
const series = ["山野来信", "夜航电台", "城市漫游", "声音实验室", "周末出逃"];
const episodes = [
  "雨后山谷",
  "月光放映室",
  "街角咖啡馆",
  "失落的磁带",
  "开往海边的列车",
  "沿着溪流徒步",
  "午夜爵士",
  "一座桥的记忆",
  "耳机里的宇宙",
  "岛屿日记",
];
const hosts = ["姜南", "陈默", "林溪", "许遥"];
const options = hosts.map((label) => ({ label, value: label }));
const shows = Array.from({ length: 48 }, (_, i) => ({
  id: i + 1,
  title:
    episodes[i % episodes.length] +
    " · " +
    String(Math.floor(i / episodes.length) + 1).padStart(2, "0"),
  series: series[i % series.length],
  host: hosts[i % hosts.length],
  status: i % 5 === 1 ? 2 : i % 5 === 3 ? 3 : 1,
  plays: i % 5 === 1 || i % 5 === 3 ? 0 : 1820 + ((i * 7369 + 9823) % 31563),
  duration: 18 + ((i * 13) % 36),
}));
type Show = (typeof shows)[number];
const pageSize = 5;
const number = new Intl.NumberFormat("zh-CN");

export default function AdminPreview() {
  const { material } = useSite();
  const surface = material === "liquid" ? "glass" : material;
  const [section, setSection] = useState(0);
  const [search, setSearch] = useState("");
  const [owners, setOwners] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Key[]>([]);
  const [sort, setSort] = useState<DataTableSort | null>(null);
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<Show>();
  const rows = shows.filter(
    (show) =>
      (!section || show.status === section) &&
      (!owners.length || owners.includes(show.host)) &&
      (show.title + show.series).includes(search.trim()),
  );
  if (sort)
    rows.sort(
      (a, b) =>
        (sort.key === "plays"
          ? a.plays - b.plays
          : a.title.localeCompare(b.title, "zh-CN")) *
        (sort.direction === "asc" ? 1 : -1),
    );
  const visible = rows.slice((page - 1) * pageSize, page * pageSize);
  const active = detail && visible.includes(detail) ? detail : visible[0];
  const columns: DataTableColumn<Show>[] = [
    {
      key: "title",
      title: "节目名称",
      sortable: true,
      cell: (show) => (
        <button
          type="button"
          className="admin-episode"
          onClick={() => setDetail(show)}
          aria-pressed={show === active}
        >
          <span className="admin-cover" data-color={show.id % 5}>
            <AudioLines size={19} />
          </span>
          <span>
            {show.title}
            <small>{show.series}</small>
          </span>
        </button>
      ),
    },
    { key: "host", title: "主播" },
    {
      key: "status",
      title: "状态",
      cell: (show) => (
        <span className="admin-status" data-status={show.status}>
          {sections[show.status].label}
        </span>
      ),
    },
    { key: "duration", title: "时长", cell: (show) => show.duration + " 分钟" },
    {
      key: "plays",
      title: "播放量",
      align: "right",
      sortable: true,
      cell: (show) => (show.plays ? number.format(show.plays) : "—"),
    },
  ];
  function reset() {
    setOwners([]);
    setSearch("");
    setPage(1);
    setSort(null);
  }
  return (
    <SidebarProvider>
      <div className="admin-workspace">
        <Sidebar
          aria-label="节目导航"
          surface={surface}
          className="admin-sidebar"
        >
          <SidebarHeader>
            <span className="admin-logo">
              <Headphones size={20} />
              声浪工作室
            </span>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup aria-label="节目状态">
              {sections.map(({ label, icon: Icon }, index) => (
                <SidebarItem
                  key={label}
                  icon={<Icon size={17} />}
                  active={section === index}
                  onClick={() => {
                    setSection(index);
                    reset();
                  }}
                >
                  {label}
                </SidebarItem>
              ))}
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>播客管理 · 演示数据</SidebarFooter>
        </Sidebar>
        <section className="admin-main">
          <div className="admin-toolbar">
            <SidebarTrigger />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="#site">Swell UI</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>节目管理</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <div className="admin-heading">
            <h1>
              {sections[section].label}
              <span>{rows.length}</span>
            </h1>
            <Button
              size="sm"
              variant="clean"
              material={material}
              aria-pressed={loading}
              onClick={() => setLoading(!loading)}
            >
              {loading ? "显示数据" : "预览加载"}
            </Button>
          </div>
          <Alert variant="info" closable className="admin-alert">
            <AlertTitle>本周发布计划</AlertTitle>
            <AlertDescription>
              还有 {shows.filter((show) => show.status === 2).length}{" "}
              期节目待审核，点击节目名称可查看详情。
            </AlertDescription>
          </Alert>
          <Form
            className="admin-filters"
            onSubmit={(event) => event.preventDefault()}
          >
            <Field>
              <FieldLabel>查找节目</FieldLabel>
              <Input
                prefix={<Search size={16} />}
                placeholder="节目或专辑名称"
                value={search}
                clearable
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
              />
            </Field>
            <Field>
              <FieldLabel>主播</FieldLabel>
              <Combobox
                placeholder="全部主播"
                surface={surface}
                multiple
                options={options}
                value={owners}
                onValueChange={(values) => {
                  setOwners(values);
                  setPage(1);
                }}
              />
            </Field>
            <Button
              type="button"
              variant="outline"
              material={material}
              onClick={reset}
            >
              重置
            </Button>
          </Form>
          <div className="admin-table">
            <DataTable
              aria-label="节目列表"
              data={visible}
              columns={columns}
              rowKey="id"
              sort={sort}
              manualSorting
              onSortChange={(next) => {
                setSort(next);
                setPage(1);
              }}
              selectable
              selectedKeys={selected}
              onSelectedKeysChange={setSelected}
              loading={loading}
              empty="没有匹配的节目，请调整筛选条件"
            />
            <div className="admin-pages">
              <span aria-live="polite">已选 {selected.length} 项</span>
              <Pagination
                page={page}
                pageSize={pageSize}
                total={rows.length}
                onPageChange={setPage}
              />
            </div>
          </div>
          {active && !loading && (
            <Tabs defaultValue="info" className="admin-detail">
              <TabsList aria-label="节目详情">
                <TabsTrigger value="info">节目详情</TabsTrigger>
                <TabsTrigger value="progress">发布进度</TabsTrigger>
              </TabsList>
              <TabsContent value="info">
                <strong>{active.title}</strong>
                <span>
                  {active.series} · {active.host} · {active.duration} 分钟
                </span>
              </TabsContent>
              <TabsContent value="progress">
                <CheckCircle2 size={16} />
                <strong>{active.title}</strong>
                <span>
                  {sections[active.status].label} ·{" "}
                  {
                    [
                      "",
                      "已上架至专辑",
                      "等待编辑审核",
                      "录音已保存，尚未送审",
                    ][active.status]
                  }
                </span>
              </TabsContent>
            </Tabs>
          )}
        </section>
      </div>
    </SidebarProvider>
  );
}
