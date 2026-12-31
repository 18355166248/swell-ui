import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import {
  readRoute,
  scrollDestination,
  type Page,
  type Navigate,
} from "./routes.js";

// 只在本标签页内保存可继续编辑的示例。禁用存储的离线环境仍支持站内往返。
const memory = new Map<string, unknown>();
export function useSession<T>(key: string, initial: T) {
  const name = "swell.preview." + key;
  const [value, setValue] = useState<T>(() => {
    if (memory.has(name)) return memory.get(name) as T;
    try {
      return JSON.parse(sessionStorage.getItem(name) ?? "null") ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    memory.set(name, value);
    try {
      sessionStorage.setItem(name, JSON.stringify(value));
    } catch {
      /* 离线文件可能没有存储权限。 */
    }
  }, [name, value]);
  return [value, setValue] as const;
}

function currentHash() {
  return location.hash || "#site";
}

export function useNavigation() {
  const [hash, setHash] = useState(currentHash);
  const route = readRoute(hash);
  const { page, target, category, material, detail } = route;
  const [last, setLast] = useSession<Partial<Record<Page | "note", string>>>(
    "last",
    {},
  );
  const [expanded, setExpanded] = useState(false);
  const inlineOffset = useRef(0);
  const panels = useRef(new Map<string, number>());
  const returning = useRef(false);
  const scrolls = useRef(new Map<string, number>());
  const previous = useRef("");
  const popping = useRef(false);

  const navigate: Navigate = (next, replace = false) => {
    if (next === currentHash()) return;
    if (!expanded) scrolls.current.set(currentHash(), window.scrollY);
    // 主动切换时只写一次历史，不让浏览器先滚到尚未切换的旧锚点。
    history[replace ? "replaceState" : "pushState"](null, "", next);
    popping.current = false;
    setHash(next);
  };
  function follow(event: MouseEvent) {
    const anchor = (event.target as Element).closest<HTMLAnchorElement>(
      'a[href^="#"]',
    );
    if (
      !anchor ||
      event.defaultPrevented ||
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    event.preventDefault();
    if (anchor.hash === "#root") {
      window.scrollTo(0, 0);
      return;
    }
    returning.current =
      anchor.hash !== currentHash() && !!anchor.closest("header");
    if (anchor.classList.contains("site-logo")) {
      inlineOffset.current = 0;
      setExpanded(false);
      scrolls.current.set("#site", 0);
      if (currentHash() === "#site") window.scrollTo(0, 0);
    }
    navigate(anchor.hash);
  }
  useLayoutEffect(() => {
    const original = history.scrollRestoration;
    history.scrollRestoration = "manual";
    function restore() {
      popping.current = true;
      setHash(currentHash());
    }
    window.addEventListener("popstate", restore);
    window.addEventListener("hashchange", restore);
    return () => {
      history.scrollRestoration = original;
      window.removeEventListener("popstate", restore);
      window.removeEventListener("hashchange", restore);
    };
  }, []);
  useLayoutEffect(() => {
    // 内层阅读区和看板独立滚动。切换场景后按内容恢复，避免把长文位置带到另一篇。
    const save = (event: Event) => {
      if (event.target === document && !expanded)
        scrolls.current.set(hash, window.scrollY);
      if (
        event.target instanceof HTMLElement &&
        event.target.matches(".note-reader article,.project-board")
      )
        panels.current.set(hash + event.target.tagName, event.target.scrollTop);
    };
    document
      .querySelectorAll<HTMLElement>(".note-reader article,.project-board")
      .forEach((node) => {
        node.scrollTop = panels.current.get(hash + node.tagName) ?? 0;
      });
    window.addEventListener("scroll", save, true);
    return () => window.removeEventListener("scroll", save, true);
  }, [hash, expanded]);

  useLayoutEffect(() => {
    if (page.id !== "site") {
      inlineOffset.current = 0;
      setExpanded(false);
    } else if (expanded) {
      // 放大时外层已滚回顶部，切页或切换场景前保留原组合视图的位置。
      scrolls.current.set(hash, inlineOffset.current);
    } else if (inlineOffset.current) {
      window.scrollTo(0, inlineOffset.current);
      inlineOffset.current = 0;
    }
  }, [expanded, hash, page]);

  useLayoutEffect(() => {
    const prior = previous.current;
    const card = target ? document.getElementById(target) : null;
    const note = page.id === "site" && detail !== "board";
    const sub =
      page.id === "site"
        ? "项目看板"
        : page.id === "gallery"
          ? (card?.querySelector("h3")?.textContent ?? category.label)
          : page.id === "button-materials"
            ? material.label
            : page.id === "mobile"
              ? "触控预览"
              : page.id === "admin"
                ? "节目管理"
                : page.id === "desktop"
                  ? "代码工作台"
                  : "弹簧调试";
    if (!note) document.title = sub + " · " + page.label + " · Swell UI";
    setLast((saved) => ({
      ...saved,
      [page.id]: hash,
      ...(note ? { note: hash } : {}),
    }));
    previous.current = hash;

    const destination = scrollDestination({
      targetExists: !!card,
      returning: popping.current || returning.current,
      previous: prior,
      hash,
      saved: scrolls.current.get(hash),
    });
    if (destination === "target") card?.scrollIntoView({ block: "start" });
    else if (!prior && page.id === "site" && detail)
      document.querySelector(".site-demo")?.scrollIntoView({ block: "start" });
    else if (destination !== null) window.scrollTo(0, destination);
    // 从弹层或上一页离开时，只把焦点交给当前可见的控件。
    const bounds = card?.getBoundingClientRect();
    if (
      card &&
      bounds &&
      bounds.bottom >
        (document.querySelector(".catalog-tabs")?.getBoundingClientRect()
          .bottom ?? 0) &&
      bounds.top < innerHeight
    )
      card.focus({ preventScroll: true });
    else if (
      prior &&
      prior !== hash &&
      (popping.current || document.activeElement === document.body)
    )
      document
        .querySelector<HTMLElement>("header a[aria-current]")
        ?.focus({ preventScroll: true });
    popping.current = false;
    returning.current = false;
  }, [hash, page, detail, category, material, target]);

  return {
    ...route,
    hash,
    navigate,
    follow,
    lastNote: last.note ?? "#site",
    expanded,
    setExpanded: (next: boolean) => {
      // 放大会卸载首屏并缩短文档，必须在浏览器把滚动位置钳回顶部之前取值。
      if (next) inlineOffset.current = window.scrollY;
      setExpanded(next);
    },
    href: (id: Page) => (page.id === id ? hash : (last[id] ?? "#" + id)),
  };
}
