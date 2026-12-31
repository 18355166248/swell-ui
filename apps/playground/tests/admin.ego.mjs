// 在生产预览入口运行，保留部署子路径。Ego 注入 page，调用方式见 activation.ego.mjs。
const assert = (await import("node:assert/strict")).default;
async function click(selector) {
  await page.snapshot({ scope: "full_page" });
  await page.click(selector);
}
const button = (label) => click('button[aria-label="' + label + '"]');
const noDrawer = () =>
  page.waitForFunction(() => !document.querySelector('[role="dialog"]'));
const combo = ".admin-filters [role=combobox]";
async function viewport(width) {
  await page.cdp("Emulation.setDeviceMetricsOverride", {
    width,
    height: width === 375 ? 812 : 940,
    deviceScaleFactor: 1,
    mobile: width === 375,
  });
  await page.cdp("Emulation.setTouchEmulationEnabled", {
    enabled: width === 375,
  });
}
async function layout(phone) {
  const result = await page.evaluate(() => {
    const nav = document.querySelector("header nav");
    const scroll = document.querySelector(".sw-table-scroll");
    return [
      document.documentElement.scrollWidth <= innerWidth,
      nav.scrollWidth <= nav.clientWidth,
      scroll.scrollWidth > scroll.clientWidth,
      getComputedStyle(scroll).overflowX,
      document.querySelector(".admin-filters label:last-of-type").control
        ?.id !== undefined,
    ];
  });
  assert.deepEqual(result, [true, true, phone, "auto", true]);
}
try {
  await page.cdp("egoAutomated.disable");
  await page.cdp("Runtime.enable");
  await page.cdp("Log.enable");
  await page.events();
  await viewport(1440);
  await page.goto(new URL("#admin", await page.url()).href);
  await page.reload();
  await page.waitForSelector(".admin-workspace table");
  await layout(false);
  await button("收起侧边栏");
  await page.waitForSelector(".admin-sidebar[data-collapsed=true]");
  await button("展开侧边栏");
  await click(".admin-sidebar button:nth-child(3)");
  await page.waitForFunction(() =>
    document
      .querySelector(".admin-heading h1")
      .textContent.startsWith("待审核"),
  );
  await click(".admin-sidebar button:first-child");
  await click('role:button[name="播放量"]');
  await page.waitForSelector("th[aria-sort=ascending]");
  await click('role:button[name="播放量"]');
  await page.waitForSelector("th[aria-sort=descending]");
  await button("选择第 1 行");
  await page.waitForSelector("thead [aria-checked=mixed]");
  await button("全选当前页");
  await page.waitForFunction(
    () =>
      document.querySelector(".admin-pages span").textContent === "已选 5 项",
  );
  await button("下一页");
  await page.waitForSelector('button[aria-label="第 2 页"][aria-current=page]');
  await click(".admin-heading button");
  await page.waitForSelector("table[aria-busy=true] .sw-skeleton");
  await click(".admin-heading button");
  await click("tbody tr:nth-child(2) .admin-episode");
  await click("[role=tablist] button:first-child");
  await page.keyboard.press("ArrowRight");
  await page.waitForSelector(
    "[role=tablist] button:last-child[aria-selected=true]",
  );
  await click(combo);
  await page.fill(combo, "陈");
  await page.waitForSelector('[role=option]:text-is("陈默")');
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.waitForSelector("[role=option][aria-selected=true]");
  await page.keyboard.press("Escape");
  await page.waitForSelector("[role=combobox][aria-expanded=false]");
  assert.ok(
    await page.evaluate(() =>
      [...document.querySelectorAll("tbody tr")].every((row) =>
        row.textContent.includes("陈默"),
      ),
    ),
  );
  await button("清空选择");
  await page.keyboard.press("Escape");
  await page.fill(".admin-filters .sw-input-field", "不存在");
  await page.waitForSelector(".admin-table td[colspan]");
  await click(".admin-filters .sw-button");
  await button("关闭提示");
  const before = await page.evaluate(() => [
    document.documentElement.dataset.theme,
    document.querySelector(".site").dataset.material,
  ]);
  await click('.site-dock button[aria-label^="使用"]');
  await click('.site-dock button[aria-label^="切换材质"]');
  await page.waitForFunction(
    ([theme, material]) =>
      document.documentElement.dataset.theme !== theme &&
      document.querySelector(".admin-heading button").dataset.material !==
        material,
    before,
  );
  console.log("桌面折叠、筛选、排序、多选、分页、骨架、详情、主题与材质通过");
  await viewport(375);
  await page.cdp("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await page.waitForFunction(() => !document.querySelector(".admin-sidebar"));
  await layout(true);
  await button("展开侧边栏");
  await page.waitForSelector("[role=dialog] .admin-sidebar");
  await page.keyboard.press("Escape");
  await noDrawer();
  await button("展开侧边栏");
  await page.waitForSelector("[role=dialog] .admin-sidebar");
  await page.snapshot();
  await page.mouse.click(350, 300, { label: "点击侧栏外部遮罩" });
  await noDrawer();
  await click(combo);
  await page.waitForSelector("[role=option]");
  assert.ok(
    await page.evaluate(() =>
      ["[role=combobox]", "[role=option]"].every(
        (selector) =>
          document.querySelector(selector).getBoundingClientRect().height >= 44,
      ),
    ),
  );
  await click('[role=option]:text-is("林溪")');
  await page.waitForSelector("[role=option][aria-selected=true]");
  await page.keyboard.press("Escape");
  await click(".admin-heading button");
  await page.waitForSelector(".sw-skeleton");
  assert.equal(
    await page.evaluate(
      () =>
        getComputedStyle(document.querySelector(".sw-skeleton")).animationName,
    ),
    "none",
  );
  await click(".admin-heading button");
  assert.ok(
    await page.evaluate(() => {
      const scroller = document.querySelector(".sw-table-scroll");
      scroller.scrollLeft = 120;
      return scroller.scrollLeft > 0 && scrollX === 0;
    }),
  );
  await click('header a[aria-label="移动端"]');
  await page.waitForSelector(".mobile-phone");
  await button("前往后台");
  await page.waitForSelector(".admin-workspace");
  await layout(true);
  const errors = (await page.events()).filter(
    ({ method, params }) =>
      method === "Runtime.exceptionThrown" ||
      (method === "Runtime.consoleAPICalled" && params.type === "error") ||
      (method === "Log.entryAdded" && params.entry.level === "error"),
  );
  assert.deepEqual(errors, []);
  console.log(
    "375px 抽屉、Esc、遮罩、44px 触控、表格滚动、减弱动效和跨页导航通过，控制台错误 0",
  );
} finally {
  await page.cdp("Emulation.setTouchEmulationEnabled", { enabled: false });
  await page.cdp("Emulation.clearDeviceMetricsOverride");
  await page.cdp("Emulation.setEmulatedMedia", { features: [] });
}
