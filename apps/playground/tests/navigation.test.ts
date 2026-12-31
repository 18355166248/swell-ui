import { describe, expect, it } from "vitest";
import {
  categories,
  materials,
  readRoute,
  scrollDestination,
} from "../src/site/routes.js";

describe("一级导航与原入口", () => {
  it.each([
    ["", "site", ""],
    ["#site/board", "site", "board"],
    ["#site/kyoto", "site", "kyoto"],
    ["#gallery", "gallery", ""],
    ["#button-materials", "button-materials", ""],
    ["#desktop", "desktop", ""],
    ["#admin", "admin", ""],
    ["#mobile", "mobile", ""],
    ["#lab", "lab", ""],
    ["#%zz", "site", ""],
  ])("%s 指向 %s", (hash, id, detail) => {
    const route = readRoute(hash);
    expect([route.page.id, route.detail]).toEqual([id, detail]);
  });
  it("组件深链保留原有卡片 ID 和旧玻璃按钮入口", () => {
    for (const name of [
      "Input",
      "Card",
      "Progress",
      "CopyButton",
      "AnimatedTabs",
      "笔记工具栏",
    ]) {
      const route = readRoute("#component-" + encodeURIComponent(name));
      expect(route.page.id).toBe("gallery");
      expect(route.target).toBe("component-" + name);
    }
    expect(readRoute("#glass-button").target).toBe(
      "component-LiquidGlassButton",
    );
  });
  it("分类和材质均可直接打开", () => {
    for (const category of categories)
      expect(readRoute("#gallery/" + category.value).category).toBe(category);
    for (const material of materials)
      expect(readRoute("#button-materials/" + material.value).material).toBe(
        material,
      );
    expect(readRoute("#button-materials").material.value).toBe("liquid");
  });
});
describe("切换和返回时的定位优先级", () => {
  const direct = {
    previous: "#site/board",
    hash: "#component-Card",
    returning: false,
    targetExists: true,
    saved: 745,
  };
  it("进入深链定位到卡片，历史返回保留阅读位置", () => {
    expect(scrollDestination(direct)).toBe("target");
    expect(scrollDestination({ ...direct, returning: true })).toBe(745);
    expect(
      scrollDestination({ ...direct, returning: true, saved: undefined }),
    ).toBe("target");
  });
  it("场景与材质切换保持位置，主动换分类回到列表开头", () => {
    for (const [previous, hash, position] of [
      ["#site", "#site/board", null],
      ["#button-materials", "#button-materials/glass", null],
      ["#gallery/forms", "#gallery/feedback", 0],
      ["#desktop", "#admin", 745],
      ["#admin", "#mobile", 745],
      ["#mobile", "#lab", 745],
      ["#lab", "#gallery/forms", 745],
    ] as const)
      expect(
        scrollDestination({ ...direct, targetExists: false, previous, hash }),
      ).toBe(position);
  });
});
