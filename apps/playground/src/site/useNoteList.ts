import { useLayoutEffect, useRef } from "react";

export function useNoteList(
  listOpen: boolean,
  selectedId: string | undefined,
  selectedIndex: number,
) {
  const list = useRef<HTMLDivElement>(null);
  const reader = useRef<HTMLElement>(null);
  const switching = useRef(false);

  // 排序和筛选可能只改变选中项的位置，主题提示等无关更新应保留手动滚动。
  useLayoutEffect(() => {
    const box = list.current;
    const active = box?.querySelector<HTMLElement>('[aria-current="true"]');
    if (box && active && box.clientHeight) {
      // 只滚动笔记列表，避免 scrollIntoView 同时移动外层页面和工具栏。
      const panel = box.getBoundingClientRect();
      const item = active.getBoundingClientRect();
      if (item.top < panel.top) box.scrollTop += item.top - panel.top;
      else if (item.bottom > panel.bottom)
        box.scrollTop += item.bottom - panel.bottom;
    }
    if (!switching.current) return;
    switching.current = false;
    // 窄屏的列表和阅读区互斥，焦点不能留在刚隐藏的按钮上。
    const target = listOpen
      ? (active ?? box?.closest("section")?.querySelector("input"))
      : reader.current;
    target?.focus({ preventScroll: true });
  }, [listOpen, selectedId, selectedIndex]);
  return { list, reader, switching };
}
