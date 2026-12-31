// 在生产预览入口运行。由 Ego 调用方提供 page，调用方式见 activation.ego.mjs。
const assert = (await import("node:assert/strict")).default;
const input = '[role="dialog"] [role="combobox"]';
const handle = '.desktop-workbench > [role="separator"][aria-label="调整目录"]';
async function click(selector) {
  await page.snapshot({ scope: "full_page" });
  await page.click(selector);
}
async function focus(selector) {
  await page.snapshot({ scope: "full_page" });
  await page.focus(selector);
}
const press = (key) => page.keyboard.press(key);
async function checkLayout(width) {
  await page.cdp("Emulation.setDeviceMetricsOverride", {
    width,
    height: width === 375 ? 812 : 940,
    deviceScaleFactor: 1,
    mobile: width === 375,
  });
  await page.waitForSelector(
    '.desktop-workbench[data-direction="' +
      (width === 375 ? "vertical" : "horizontal") +
      '"]',
  );
  const result = await page.evaluate(() => {
    const nav = document.querySelector("header nav");
    const bar = document.querySelector(".desktop-editor [role=toolbar]");
    return [
      document.documentElement.scrollWidth <= innerWidth,
      nav.scrollWidth <= nav.clientWidth,
      bar.scrollWidth <= bar.clientWidth,
      document.querySelectorAll(".desktop-workbench > [data-resizable-panel]")
        .length,
      document.querySelectorAll(".desktop-editor .sw-scrollbar").length,
    ];
  });
  assert.deepEqual(result, [true, true, true, 3, 2], String(width));
}
try {
  await page.cdp("egoAutomated.disable");
  await page.cdp("Runtime.enable");
  await page.cdp("Log.enable");
  await page.events();
  await page.goto(new URL("#desktop", await page.url()).href);
  await page.reload();
  await checkLayout(1280);
  await focus(handle);
  await press("ArrowRight");
  await page.waitForSelector(handle + '[aria-valuenow="23"]');
  const [x, y] = await page.evaluate((selector) => {
    const rect = document.querySelector(selector).getBoundingClientRect();
    return [rect.x + rect.width / 2, rect.y + rect.height / 2];
  }, handle);
  await page.mouse.move(x, y, { label: "定位目录分割线" });
  await page.mouse.down();
  await page.mouse.move(x + 85, y, { label: "向右扩大目录区域" });
  await page.mouse.up();
  assert.ok(
    await page.evaluate(
      (selector) =>
        Number(document.querySelector(selector).getAttribute("aria-valuenow")) >
        29,
      handle,
    ),
  );
  await focus(".desktop-side [role=treeitem][aria-selected=true]");
  await press("ArrowDown");
  await press("Enter");
  await page.waitForFunction(
    () =>
      document.querySelector(".desktop-editor strong").textContent ===
      "routes.ts",
  );
  await press("ArrowLeft");
  await press("ArrowLeft");
  await page.waitForSelector("[role=treeitem][aria-expanded=false]:focus");
  await press("ArrowRight");
  await press("ArrowRight");
  await press(" ");
  await page.waitForFunction(
    () =>
      document.querySelector(".desktop-editor strong").textContent ===
      "Controls.tsx",
  );
  await focus('button[aria-label="缩小字号"]');
  await press("ArrowRight");
  await press("Enter");
  await page.waitForFunction(
    () =>
      document.querySelector(".desktop-editor [role=group] span")
        .textContent === "14" &&
      getComputedStyle(document.querySelector(".desktop-editor code"))
        .fontSize === "14px",
  );
  // 触达字号边界的按钮会被禁用，焦点应转到仍可操作的按钮。
  const focused = () =>
    page.evaluate(() => document.activeElement.getAttribute("aria-label"));
  for (let i = 0; i < 4; i++) await press("Enter");
  await page.waitForSelector('button[aria-label="放大字号"]:disabled');
  assert.equal(await focused(), "缩小字号");
  await press("ArrowRight");
  assert.equal(await focused(), "显示行号");
  await press("ArrowLeft");
  for (let i = 0; i < 7; i++) await press("Enter");
  await page.waitForSelector('button[aria-label="缩小字号"]:disabled');
  assert.equal(await focused(), "放大字号");
  await press("ArrowRight");
  assert.equal(await focused(), "显示行号");
  await press("ArrowLeft");
  for (let i = 0; i < 3; i++) await press("Enter");
  await press("ArrowRight");
  await press(" ");
  await page.waitForSelector(".desktop-editor [data-numbers=false]");
  const scroll = await page.evaluate(() => {
    const viewport = document.querySelector(
      ".desktop-editor .sw-scroll-viewport",
    );
    viewport.scrollTo(200, 300);
    return [viewport.scrollLeft > 0, viewport.scrollTop > 0];
  });
  assert.deepEqual(scroll, [true, true]);
  await click('button[aria-label="回到首行"]');
  await page.waitForFunction(
    () =>
      document.querySelector(".desktop-editor .sw-scroll-viewport")
        .scrollTop === 0,
  );
  await press("Control+k");
  await page.waitForSelector(input + ":focus");
  await page.snapshot();
  await page.fill(input, "没有这个文件");
  await page.waitForSelector("[role=dialog] [role=status]");
  await press("Escape");
  await press("Control+k");
  await page.waitForSelector(input + ":focus");
  assert.equal(
    await page.evaluate(() => document.querySelector("[role=combobox]").value),
    "",
  );
  await page.snapshot();
  await page.fill(input, "tsx");
  await press("ArrowDown");
  await press("Enter");
  await page.waitForFunction(
    () =>
      !document.querySelector("[role=dialog]") &&
      document.activeElement.getAttribute("aria-label") === "回到首行" &&
      document.querySelector(".desktop-editor strong").textContent ===
        "Wave.tsx",
  );
  await click('button[aria-label="打开命令面板"]');
  await page.waitForSelector(input + ":focus");
  await press("Escape");
  await page.waitForFunction(
    () =>
      !document.querySelector("[role=dialog]") &&
      document.activeElement.getAttribute("aria-label") === "打开命令面板",
  );
  const theme = await page.evaluate(
    () => document.documentElement.dataset.theme,
  );
  await press("Meta+k");
  await page.waitForSelector(input + ":focus");
  await page.snapshot();
  await page.fill(input, "theme");
  await page.waitForSelector(
    '[data-command-item^="theme"][aria-selected=true]',
  );
  await press("Escape");
  await press("Control+k");
  await page.waitForSelector(input + ":focus");
  assert.deepEqual(
    await page.evaluate(() => {
      const field = document.querySelector("[role=combobox]");
      const first = document.querySelector(
        "[role=option]:not([hidden])[aria-disabled=false]",
      );
      return [
        field.value,
        first.dataset.commandItem.split(" ")[0],
        first.getAttribute("aria-selected"),
        field.getAttribute("aria-activedescendant") === first.id,
      ];
    }),
    ["", "Controls.tsx", "true", true],
  );
  await press("Enter");
  await page.waitForFunction(() => !document.querySelector("[role=dialog]"));
  assert.deepEqual(
    await page.evaluate(() => [
      document.querySelector(".desktop-editor strong").textContent,
      document.documentElement.dataset.theme,
    ]),
    ["Controls.tsx", theme],
  );
  await press("Meta+k");
  await page.waitForSelector(input + ":focus");
  await page.snapshot();
  await page.fill(input, "theme");
  await press("Enter");
  await page.waitForFunction(
    (old) =>
      !document.querySelector("[role=dialog]") &&
      document.documentElement.dataset.theme !== old,
    theme,
  );
  for (let i = 0; i < 4; i++) {
    const before = await page.evaluate(
      () => document.querySelector(".site").dataset.material,
    );
    await click('button[aria-label="切换工作台材质"]');
    await page.waitForFunction((old) => {
      const current = document.querySelector(".site").dataset.material;
      return (
        current !== old &&
        document.querySelector(".desktop-editor [role=toolbar]").dataset
          .surface === (current === "liquid" ? "glass" : current)
      );
    }, before);
  }
  await page.cdp("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await checkLayout(375);
  await focus(handle);
  await press("ArrowDown");
  await page.waitForSelector(handle + '[aria-valuenow="26"]');
  await click('button[aria-label="打开命令面板"]');
  await page.waitForSelector(input + ":focus");
  assert.ok(
    await page.evaluate(() => {
      const dialog = document.querySelector("[role=dialog]");
      const rect = dialog.getBoundingClientRect();
      return (
        rect.left >= 0 &&
        rect.right <= innerWidth &&
        dialog.scrollWidth <= dialog.clientWidth &&
        getComputedStyle(dialog).transform === "none"
      );
    }),
  );
  await press("Escape");
  await page.waitForFunction(() => !document.querySelector("[role=dialog]"));
  await click('header a[href="#admin"]');
  await page.waitForSelector(".admin-workspace");
  await click('.site-dock button[aria-label="前往桌面"]');
  await checkLayout(375);
  const errors = (await page.events()).filter(
    ({ method, params }) =>
      method === "Runtime.exceptionThrown" ||
      (method === "Runtime.consoleAPICalled" && params.type === "error") ||
      (method === "Log.entryAdded" && params.entry.level === "error"),
  );
  assert.deepEqual(errors, []);
  console.log(
    "桌面 1280 / 375：三栏拖拽、树与工具栏键盘、双向滚动、命令与焦点、主题材质、减弱动效和跨页返回通过",
  );
} finally {
  await page.cdp("Emulation.clearDeviceMetricsOverride");
  await page.cdp("Emulation.setEmulatedMedia", { features: [] });
}
