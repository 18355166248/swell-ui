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

try {
  await page.cdp("Emulation.setDeviceMetricsOverride", {
    width: 375,
    height: 812,
    mobile: true,
    deviceScaleFactor: 1,
  });
  await page.goto(new URL("tests/admin/styles.html", home).href);
  await page.waitForSelector(".sw-tabs");
  await click("分段选项 1");
  await press("End");
  await page.waitForSelector(".sw-tabs button:last-child[aria-pressed=true]");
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
  console.log("375px 样式回归通过");
} finally {
  await page.cdp("Emulation.clearDeviceMetricsOverride");
  await page.goto(home.href);
}
