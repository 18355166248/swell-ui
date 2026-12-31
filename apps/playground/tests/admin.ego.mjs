// 在生产预览入口运行，保留部署子路径。Ego 注入 page，调用方式见 activation.ego.mjs。
// 子路径构建后先运行 pnpm --filter @swell/playground exec node tests/build-admin-fixture.mjs。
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
async function checkContracts() {
  const home = new URL(".", await page.url());
  await page.goto(new URL("tests/admin/index.html", home).href);
  await page.waitForSelector("#owner");
  const submitted = () =>
    page.evaluate(() => {
      const form = document.querySelector("form");
      let result = null;
      function collect(event) {
        event.preventDefault();
        result = new FormData(form).getAll("owner");
      }
      form.addEventListener("submit", collect);
      form.requestSubmit();
      form.removeEventListener("submit", collect);
      return result;
    });
  const associations = () =>
    page.evaluate(() => {
      const control = document.querySelector("#owner");
      const slot = document.querySelector("#slot");
      return [
        document.querySelector("label").control === control,
        control.getAttribute("aria-describedby"),
        control.getAttribute("aria-invalid"),
        slot.labels[0].textContent,
        slot.getAttribute("aria-describedby"),
        slot.getAttribute("aria-invalid"),
      ];
    });
  const expected = [
    true,
    "help owner-field-error",
    "true",
    "名称",
    null,
    "false",
  ];
  assert.deepEqual(await associations(), expected);
  // 水合前没有自定义校验和事件处理，即使填了搜索词也不能提交空选择。
  assert.equal(
    await page.evaluate(() => document.querySelector("form").checkValidity()),
    false,
  );
  await page.snapshot();
  await page.fill("#owner", "xyz");
  assert.equal(await submitted(), null);
  await click("#hydrate");
  await page.waitForFunction(
    () =>
      document.querySelector("#owner").validity.customError &&
      !document.querySelector("form :required"),
  );
  assert.deepEqual(await associations(), expected);

  assert.equal(await submitted(), null);
  // 浏览器将焦点还给搜索框并打开选项，先收起再验证下方标签页。
  assert.equal(await page.evaluate(() => document.activeElement.id), "owner");
  await button("收起选项");
  await page.waitForSelector("[role=combobox][aria-expanded=false]");
  const stops = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('[role=tab][tabindex="0"]')].map(
        (item) => item.textContent,
      ),
    );
  const visible = () =>
    page.evaluate(() =>
      [...document.querySelectorAll("[role=tabpanel]")]
        .filter((panel) => getComputedStyle(panel).display !== "none")
        .map((panel) => panel.textContent),
    );
  assert.deepEqual(await stops(), ["第一项"]);
  assert.deepEqual(await visible(), []);
  await click('role:tab[name="第二项"]');
  assert.deepEqual(await visible(), ["第二面板"]);
  assert.deepEqual(await stops(), ["第二项"]);
  await click('role:button[name="移除第二项"]');
  assert.deepEqual(await stops(), ["第一项"]);
  await page.focus('[role=tab][tabindex="0"]');
  await page.keyboard.press("ArrowRight");
  assert.deepEqual(await visible(), ["最后面板"]);
  assert.deepEqual(await stops(), ["最后一项"]);

  const activeVisible = () =>
    page.waitForFunction(
      () => {
        const list = document.querySelector("[role=listbox]");
        const item = document.getElementById(
          document
            .querySelector("#owner")
            .getAttribute("aria-activedescendant"),
        );
        if (
          !item ||
          item.textContent !== "主播59" ||
          !list ||
          list.scrollTop <= 0
        )
          return false;
        const bounds = list.getBoundingClientRect();
        const rect = item.getBoundingClientRect();
        return rect.top >= bounds.top && rect.bottom <= bounds.bottom;
      },
      undefined,
      { timeout: 4000 },
    );
  await click("#owner");
  await page.fill("#owner", "xyz");
  assert.equal(await submitted(), null);
  await page.keyboard.press("Escape");
  await page.waitForSelector("[role=combobox][aria-expanded=false]");
  await page.keyboard.press("ArrowUp");
  await activeVisible();
  await page.fill("#owner", "主播59");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await activeVisible();
  assert.deepEqual(await submitted(), ["owner-59"]);
  await page.keyboard.press("Escape");
  await click("#owner");
  assert.equal(
    await page.evaluate(() => document.querySelector("#owner").value),
    "",
  );
  assert.deepEqual(await submitted(), ["owner-59"]);
  await button("清空选择");
  assert.equal(await submitted(), null);
  console.log(
    "对象插槽、条件提示、SSR 和水合关联、水合前后必填与提交值、长列表高亮滚动、面板互斥、动态标签键盘入口通过",
  );
  await page.goto(new URL("#admin", home).href);
}

try {
  await page.cdp("egoAutomated.disable");
  await page.cdp("Runtime.enable");
  await page.cdp("Log.enable");
  await page.events();
  await viewport(1440);
  await checkContracts();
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
