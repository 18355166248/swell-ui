// 先构建带子路径的 Playground 和 build-admin-fixture.mjs，再从生产预览首页注入 Ego page。
const assert = (await import("node:assert/strict")).default;
const home = new URL(".", await page.url());
const press = (key) => page.keyboard.press(key);
async function click(name) {
  await page.snapshot();
  await page.click('role:button[name="' + name + '"]');
}
async function fits(selector) {
  await page.waitForSelector(selector);
  const sizes = await page.evaluate(
    (selector) =>
      [...document.querySelectorAll(selector)].map((node) => {
        const { left, right } = node.getBoundingClientRect();
        return { left, right, overflow: node.scrollWidth - node.clientWidth };
      }),
    selector,
  );
  for (const rect of sizes) {
    assert.ok(
      rect.left >= 0 && rect.right <= 375 && rect.overflow <= 1,
      selector + " " + JSON.stringify(rect),
    );
  }
}
async function dismiss() {
  await press("Escape");
  await page.waitForFunction(
    () =>
      !document.querySelector(
        "[data-radix-popper-content-wrapper], [role=dialog]",
      ),
  );
}

async function viewport(width) {
  await page.cdp("Emulation.setDeviceMetricsOverride", {
    width,
    height: 812,
    mobile: true,
    deviceScaleFactor: 1,
  });
}

async function selectedInView() {
  await page.waitForFunction(() => {
    const group = document.querySelector(".sw-tabs");
    const selected = group.querySelector("[aria-pressed=true]");
    const rect = selected.getBoundingClientRect();
    const bounds = group.getBoundingClientRect();
    return (
      group.scrollLeft > 0 &&
      rect.left >= bounds.left &&
      rect.right + 3 <= bounds.right
    );
  });
}

// 等一轮布局和 ResizeObserver 通知，防止同帧的两次宽度切换被合并。
async function afterLayout() {
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
}

async function checkFirstFocus() {
  await afterLayout();
  const state = await page.evaluate(() => {
    const group = document.querySelector(".sw-tabs");
    const first = group.firstElementChild;
    const bounds = group.getBoundingClientRect();
    const rect = first.getBoundingClientRect();
    return {
      focused: first.matches(":focus-visible"),
      selected: group.lastElementChild.matches("[aria-pressed=true]"),
      visible: rect.left >= bounds.left + 3 && rect.right <= bounds.right - 3,
      width: innerWidth,
    };
  });
  assert.deepEqual(state, {
    focused: true,
    selected: true,
    visible: true,
    width: 375,
  });
}

async function checkContrast() {
  // 只模拟复制回执，不写入系统剪贴板。检查实际成功图标和滑块的渲染颜色。
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async () => {} },
    });
    for (const button of document.querySelectorAll(".sw-copy")) button.click();
  });
  await page.waitForFunction(
    () =>
      document.querySelectorAll(
        '.sw-copy[data-status="success"] .sw-button-feedback svg',
      ).length === 4,
  );
  await page.waitForSelector(".sw-scroll-thumb");
  const samples = await page.evaluate(async () => {
    const nodes = [...document.querySelectorAll(".sw-copy, .sw-scroll-thumb")];
    await Promise.all(
      nodes.flatMap((node) =>
        node.getAnimations().map((animation) => animation.finished),
      ),
    );
    return nodes.map((node) => {
      const icon = node.querySelector(".sw-button-feedback svg");
      const rect = (icon ?? node).getBoundingClientRect();
      if (icon) icon.style.visibility = "hidden";
      return {
        theme: node.closest("[data-theme]").dataset.theme,
        name: node.dataset.variant ?? "thumb",
        color: icon
          ? getComputedStyle(icon).color
          : getComputedStyle(node.closest("[data-theme]")).backgroundColor,
        x: Math.floor(rect.left + rect.width / 2),
        y: Math.floor(rect.top + rect.height / 2),
      };
    });
  });
  assert.equal(samples.length, 6);
  const png = await page.cdp("Page.captureScreenshot", { format: "png" });
  const ratios = await page.evaluate(
    async ({ data, samples }) => {
      for (const icon of document.querySelectorAll(".sw-button-feedback svg"))
        icon.style.removeProperty("visibility");
      const image = new Image();
      image.src = "data:image/png;base64," + data;
      await image.decode();
      const ctx = new OffscreenCanvas(image.width, image.height).getContext(
        "2d",
      );
      ctx.drawImage(image, 0, 0);
      function luminance(rgb) {
        const [r, g, b] = Array.from(rgb, (channel) => {
          const s = channel / 255;
          return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      }
      return samples.map(({ x, y, color }) => {
        const a = luminance(ctx.getImageData(x, y, 1, 1).data);
        const b = luminance(color.match(/\d+/g).map(Number));
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      });
    },
    { data: png.data, samples },
  );
  for (const [i, { theme, name }] of samples.entries()) {
    console.log(theme, name, ratios[i].toFixed(2));
    assert.ok(ratios[i] >= (name === "thumb" ? 3 : 4.5));
  }
}

try {
  await viewport(812);
  await page.goto(new URL("tests/admin/styles.html", home).href);
  await page.waitForSelector(".sw-tabs");
  await click("分段选项 1");
  await press("End");
  await page.waitForSelector(".sw-tabs button:last-child[aria-pressed=true]");
  assert.equal(
    await page.evaluate(() => document.querySelector(".sw-tabs").scrollLeft),
    0,
  );
  for (let i = 0; i < 5; i++) await press("Shift+Tab");
  await page.waitForSelector(".sw-tabs button:first-child:focus-visible");
  await viewport(375);
  await checkFirstFocus();
  // 模拟后台刷新数据，避免点击测试按钮把键盘焦点移出分段栏。
  await page.snapshot();
  await page.evaluate(() => document.querySelector("#refresh-tabs").click());
  await page.waitForFunction(
    () => document.querySelector("#refresh-tabs").textContent === "分段已刷新",
  );
  await checkFirstFocus();
  console.log("缩窄和同值刷新时，首项焦点环可见且末项仍选中");

  await viewport(812);
  await afterLayout();
  await press("End");
  await page.waitForSelector(".sw-tabs button:last-child:focus");
  await viewport(375);
  await selectedInView();
  assert.deepEqual(
    await page.evaluate(() => {
      const group = document.querySelector(".sw-tabs");
      const focus = document.activeElement;
      return [
        document.documentElement.scrollWidth <= innerWidth,
        group.scrollLeft > 0,
        focus === group.lastElementChild,
        focus.getBoundingClientRect().right + 3 <=
          group.getBoundingClientRect().right,
      ];
    }),
    [true, true, true, true],
  );
  await press("Home");
  await page.waitForFunction(
    () => document.querySelector(".sw-tabs").scrollLeft === 0,
  );
  await click("重排分段");
  await page.waitForSelector(".sw-tabs button:last-child[aria-pressed=true]");
  await selectedInView();
  assert.equal(
    await page.evaluate(
      () => document.querySelector(".sw-tabs [aria-pressed=true]").textContent,
    ),
    "分段选项 1",
  );
  console.log("812px 缩至 375px、同值重排后选中项可见");
  for (const context of [false, true]) {
    await page.snapshot();
    if (context) {
      await page.evaluate(() => {
        const target = document.querySelector("#context");
        target.dispatchEvent(
          new MouseEvent("contextmenu", {
            bubbles: true,
            cancelable: true,
            clientX: 188,
            clientY: 120,
            button: 2,
          }),
        );
      });
    } else await click("收件箱");
    await page.waitForSelector("[role=menu]:focus-within");
    // 上一次键盘操作后，Radix 可能已经聚焦首项，此时 Home 会再异步聚焦一次。
    if (
      await page.evaluate(() => document.activeElement.matches("[role=menu]"))
    )
      await press("Home");
    await page.waitForSelector("[role=menuitem][aria-haspopup=menu]:focus");
    await press("ArrowRight");
    await page.waitForSelector(".sw-submenu [role=menuitem]:focus");
    await fits("[role=menu], [role=menuitem]");
    const ring = await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement);
      return [style.outlineWidth, style.outlineOffset, style.outlineStyle];
    });
    assert.deepEqual(ring, ["2px", "-2px", "solid"]);
    console.log(
      context ? "ContextMenu" : "DropdownMenu",
      await page.evaluate(() =>
        document.querySelector(".sw-submenu").getBoundingClientRect().toJSON(),
      ),
    );
    await dismiss();
  }
  await page.snapshot();
  await page.click('button[aria-label="长选项"]');
  await fits("[role=option]");
  await fits("[data-radix-select-viewport]");
  await dismiss();
  await click("弹窗");
  await fits("[role=dialog], [role=dialog] p");
  assert.ok(
    await page.evaluate(() => {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector(".sw-dialog-title"));
      const close = document
        .querySelector('[aria-label="关闭对话框"]')
        .getBoundingClientRect();
      return [...range.getClientRects()].every(
        (rect) => rect.right < close.left || rect.top >= close.bottom,
      );
    }),
  );
  await dismiss();
  await click("浮层");
  await fits(".sw-floating");
  await dismiss();
  await page.snapshot();
  await page.hover('role:button[name="说明"]');
  await fits(".sw-floating");
  assert.ok(
    await page.evaluate(() => {
      const content = document.querySelector(".sw-floating > div");
      return (
        content.scrollHeight > content.clientHeight &&
        content.scrollWidth <= content.clientWidth &&
        getComputedStyle(content).overflowY === "auto"
      );
    }),
  );
  await dismiss();
  await page.snapshot();
  await page.focus('[aria-label="搜索命令"]');
  assert.ok(
    await page.evaluate(() =>
      getComputedStyle(document.activeElement.parentElement).boxShadow.includes(
        "inset",
      ),
    ),
  );
  await checkContrast();
  console.log("375px 样式回归通过");
} finally {
  await page.cdp("Emulation.clearDeviceMetricsOverride");
  await page.goto(home.href);
}
