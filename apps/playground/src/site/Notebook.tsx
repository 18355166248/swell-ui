import { SiteCopy, useSite } from "./Controls.js";
import { useLayoutEffect, useState } from "react";
import {
  ArrowDownWideNarrow,
  ArrowUpWideNarrow,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Files,
  Folder,
  Link2,
  NotebookPen,
  Search,
  Share,
  Star,
  X,
} from "lucide-react";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Input,
  Select,
  useToast,
} from "@swell/ui";
import { useSession } from "./navigation.js";
import type { Navigate } from "./routes.js";
import { useNoteList } from "./useNoteList.js";
import lake from "./lake.webp";

const notes = [
  {
    id: "lake",
    title: "富士山下的清晨",
    folder: "旅行手记",
    date: "9 月 15 日",
    time: "08:42",
    intro:
      "五点半，天刚蒙蒙亮。推开窗，湖面上还浮着一层薄雾，远处的富士山像一张正在显影的照片。",
    heading: "沿着河口湖慢慢走",
    body: "从北岸的小径往东走，路边的芒草沾着露水。第一缕光落在山顶，积雪泛起很浅的粉色。岸边有人支起画架，调了一大盘蓝。",
  },
  {
    id: "motion",
    title: "动效设计的节奏感",
    folder: "设计灵感",
    date: "9 月 14 日",
    time: "16:20",
    intro:
      "好的动效会让人知道，刚才的操作去了哪里。一个按钮被按下时，反馈要赶在视线移开之前。",
    heading: "从按下到松开",
    body: "先让表面轻轻下沉，再让它回到原位。松手时留一点余韵，下一次点击仍然可以随时发生。",
  },
  {
    id: "books",
    title: "《设计中的设计》摘记",
    folder: "阅读笔记",
    date: "9 月 12 日",
    time: "21:08",
    intro: "读到关于日常用品的那一章，我停下来，重新看了看自己每天使用的杯子。",
    heading: "重新观察熟悉的东西",
    body: "把书放下，用一张纸画出杯子的轮廓。握住杯柄的时候，原来手指刚好避开了最热的地方。",
  },
  {
    id: "walk",
    title: "周末的城市漫步",
    folder: "生活随记",
    date: "9 月 10 日",
    time: "17:35",
    intro:
      "沿着梧桐树下的影子走，一直走到街角新开的面包房。店门口有两张小圆桌。",
    heading: "街角的气味",
    body: "刚出炉的可颂和雨后潮湿的木头混在一起。靠窗坐了半小时，记下七种不同颜色的雨伞。",
  },
  {
    id: "type",
    title: "关于排版的几个细节",
    folder: "设计灵感",
    date: "9 月 8 日",
    time: "10:12",
    intro:
      "把同一段文字排成三种行宽，印在纸上，读到第三行时，眼睛已经做出了选择。",
    heading: "给文字留一点空气",
    body: "标题和第一段之间留出停顿，后面的段落保持稳定的节奏。把字号缩小一级后，再看标点有没有挤在一起。",
  },
  {
    id: "kyoto",
    title: "京都小店地图",
    folder: "旅行手记",
    date: "9 月 6 日",
    time: "11:00",
    intro: "鸭川边的旧书店，每周三休息。门口那排木箱里装的都是旧杂志和明信片。",
    heading: "下一站，出町柳",
    body: "顺着河岸向北，绕到市场旁的小巷里。上次没来得及看的染织铺，就藏在蓝色门帘后面。",
  },
];
const folders = Array.from(new Set(notes.map((note) => note.folder)));

function ShareNote({ note }: { note: (typeof notes)[number] }) {
  const { material } = useSite();
  const [feedback, setFeedback] = useState("");
  const link = new URL("#site/" + note.id, location.href).href;
  return (
    <Dialog onOpenChange={() => setFeedback("")}>
      <DialogTrigger asChild>
        <Button
          material={material}
          size="sm"
          variant="clean"
          className="note-share"
        >
          <Share />
          分享
        </Button>
      </DialogTrigger>
      <DialogContent>
        <div className="site-row">
          <DialogTitle>分享「{note.title}」</DialogTitle>
          <DialogClose asChild>
            <Button variant="ghost" size="icon" aria-label="关闭">
              <X />
            </Button>
          </DialogClose>
        </div>
        <DialogDescription>
          此链接仅用于本机预览，打开后可直接阅读这篇笔记。
        </DialogDescription>
        <div className="site-row note-link">
          <Input
            readOnly
            prefix={<Link2 size={16} />}
            aria-label="笔记链接"
            value={link}
            onFocus={(event) => event.target.select()}
          />
          <SiteCopy
            variant="primary"
            text={link}
            aria-label="复制链接"
            onCopied={() => setFeedback("已复制链接")}
            onCopyError={() =>
              setFeedback("无法访问剪贴板，请选中链接手动复制")
            }
          />
        </div>
        <p className="note-feedback" role="status">
          {feedback}
        </p>
      </DialogContent>
    </Dialog>
  );
}

export function Notebook({
  route,
  navigate,
}: {
  route: string;
  navigate: Navigate;
}) {
  const [favorites, setFavorites] = useSession("favorites", [
    "motion",
    "kyoto",
  ]);
  const [ascending, setAscending] = useSession("ascending", false);
  const [filter, setFilter] = useSession("notes", {
    route: "",
    query: "",
    collection: "全部笔记",
    listOpen: false,
  });
  // 分享直达或历史跳转优先显示指定的笔记，不被上次搜索结果遮住。
  const { query, collection, listOpen } =
    filter.route === route
      ? filter
      : { query: "", collection: "全部笔记", listOpen: false };
  const { toast } = useToast();
  function inCollection(
    note: (typeof notes)[number],
    name: string,
    stars = favorites,
  ) {
    if (name === "我的收藏") return stars.includes(note.id);
    return name === "全部笔记" || name === note.folder;
  }
  function search(query: string, collection: string, stars = favorites) {
    const matches = notes.filter(
      (note) =>
        inCollection(note, collection, stars) &&
        [note.title, note.intro, note.heading, note.body, note.folder].some(
          (text) => text.includes(query.trim()),
        ),
    );
    return ascending ? matches.reverse() : matches;
  }
  const results = search(query, collection);
  const current =
    results.find((note) => note.id === (route || "lake")) ?? results[0];
  const { list, reader, switching } = useNoteList(
    listOpen,
    current?.id,
    results.indexOf(current),
  );
  useLayoutEffect(() => {
    document.title =
      (current?.title ?? "笔记工作台") + " · 组合预览 · Swell UI";
  }, [current]);
  const starred = current && favorites.includes(current.id);
  const collections = ["全部笔记", "我的收藏", ...folders];
  function updateFilter(query: string, collection: string, stars = favorites) {
    const matches = search(query, collection, stars);
    const selected =
      matches.find((note) => note.id === current?.id) ?? matches[0];
    const next = selected?.id === "lake" && !route ? "" : (selected?.id ?? "");
    setFilter({ query, collection, route: next, listOpen });
    navigate(next ? "#site/" + next : "#site", true);
  }
  function changeCollection(name: string) {
    updateFilter("", name);
  }
  return (
    <div className="notebook" data-list={listOpen}>
      <aside>
        <div className="note-logo">
          <NotebookPen size={20} />
          Swell Note
        </div>
        <nav aria-label="笔记分类">
          {collections.map((name, index) => {
            const Icon = index === 0 ? Files : index === 1 ? Star : Folder;
            return (
              <div key={name}>
                {index === 2 && <h3>文件夹</h3>}
                <button
                  aria-pressed={collection === name}
                  onClick={() => changeCollection(name)}
                >
                  <Icon size={16} />
                  {name}
                  <small>
                    {notes.filter((note) => inCollection(note, name)).length}
                  </small>
                </button>
              </div>
            );
          })}
        </nav>
        <div className="note-owner">
          <b>林</b>林小舟
        </div>
      </aside>
      <section className="note-list">
        <div className="site-row">
          <h2>{collection}</h2>
          <Select
            className="note-filter"
            aria-label="笔记分类"
            value={collection}
            onValueChange={changeCollection}
            options={collections.map((value) => ({ value, label: value }))}
          />
          <Button
            size="icon"
            variant="ghost"
            aria-label={ascending ? "最新优先" : "最早优先"}
            title={ascending ? "最新优先" : "最早优先"}
            onClick={() => setAscending(!ascending)}
          >
            {ascending ? <ArrowUpWideNarrow /> : <ArrowDownWideNarrow />}
          </Button>
        </div>
        <Input
          aria-label="搜索笔记"
          className="note-search"
          prefix={<Search size={15} />}
          size="sm"
          placeholder="搜索笔记"
          clearable
          value={query}
          onChange={(event) => updateFilter(event.target.value, collection)}
        />
        <div className="note-results" ref={list}>
          {results.map((note) => (
            <button
              key={note.id}
              aria-current={note === current}
              onClick={() => {
                switching.current = listOpen;
                const next = note === current ? route : note.id;
                setFilter({
                  route: next,
                  query,
                  collection,
                  listOpen: false,
                });
                if (note !== current) navigate("#site/" + note.id);
              }}
            >
              <strong>{note.title}</strong>
              <span>{note.intro}</span>
              <small>
                {note.date} <i />
                {note.folder}
              </small>
            </button>
          ))}
          {!results.length && (
            <p role="status">{query ? "没有匹配的笔记" : "暂无收藏"}</p>
          )}
        </div>
      </section>
      <section className="note-reader" aria-label="阅读笔记">
        <div className="site-row note-toolbar">
          <Button
            className="note-back"
            variant="ghost"
            size="sm"
            onClick={() => {
              switching.current = true;
              setFilter({ route, query, collection, listOpen: true });
            }}
          >
            <ChevronLeft />
            笔记列表
          </Button>
          {current && (
            <>
              <span>
                <BookOpen size={15} /> 笔记 <ChevronRight size={13} />{" "}
                {current.folder}
              </span>
              <Button
                variant="ghost"
                size="icon"
                aria-pressed={starred}
                aria-label={starred ? "取消收藏" : "收藏笔记"}
                onClick={() => {
                  const stars = starred
                    ? favorites.filter((id) => id !== current.id)
                    : [...favorites, current.id];
                  setFavorites(stars);
                  if (collection === "我的收藏")
                    updateFilter(query, collection, stars);
                  toast({
                    message: starred ? "已取消收藏" : "已加入我的收藏",
                    variant: "success",
                  });
                }}
              >
                <Star fill={starred ? "#ffbd28" : "none"} />
              </Button>
              <ShareNote note={current} key={route} />
            </>
          )}
        </div>
        {current ? (
          <article key={current.id} tabIndex={0} ref={reader}>
            <h2>{current.title}</h2>
            <div className="note-meta">
              <CalendarDays size={14} />
              2026 年 {current.date}
              <Clock3 size={14} />
              {current.time}
            </div>
            {current.id === "lake" && (
              <img
                width="1440"
                height="480"
                src={lake}
                alt="晨曦中的富士山与河口湖，一叶小舟掠过水面"
              />
            )}
            <p>{current.intro}</p>
            <h3>{current.heading}</h3>
            <p>{current.body}</p>
          </article>
        ) : (
          <p className="note-empty">请选择其他分类或更换搜索词</p>
        )}
      </section>
    </div>
  );
}
