// 在生产预览入口运行，保留部署子路径。Ego 注入 page，调用方式见 activation.ego.mjs。
const assert = (await import("node:assert/strict")).default;
const phone = ".mobile-phone";
const sheet = ".mobile-phone [role=dialog]";
const handle = 'button[aria-label="调整面板高度"]';
const click = async (selector) => {
  await page.snapshot({ scope: "full_page" });
  await page.click(selector);
};
const noPanel = () =>
  page.waitForFunction(
    () => !document.querySelector(".mobile-phone [role=dialog]"),
  );
async function heightIs(ratio) {
  await page.waitForFunction(
    (ratio) => {
      const panel = document.querySelector(".mobile-phone [role=dialog]");
      if (!panel) return false;
      const r = panel.getBoundingClientRect();
      const frame = document
        .querySelector(".mobile-phone")
        .getBoundingClientRect();
      return (
        Math.abs(r.height - frame.height * ratio) < 1 &&
        Math.abs(r.bottom - frame.bottom) < 1
      );
    },
    ratio,
    { timeout: 4000 },
  );
}
async function swipe(selector, dx, dy, duration = 360, origin = {}) {
  await page.snapshot();
  const [x, y] = await page.evaluate(
    ({ selector, origin }) => {
      const node = document.querySelector(selector);
      const r = node.getBoundingClientRect();
      const x = origin.x ?? r.left + r.width / 2;
      const y = origin.y ?? r.top + r.height / 2;
      if (!node.contains(document.elementFromPoint(x, y)))
        throw Error("触点未命中 " + selector + " " + [x, y, r.top, r.bottom]);
      return [x, y];
    },
    { selector, origin },
  );
  // 显式指定每个触点的事件时间，避免把 CDP 的调用耗时当成手势速度。
  const start = Date.now() - duration;
  for (let i = 0; i <= 6; i++) {
    await page.cdp("Input.dispatchTouchEvent", {
      type: i ? "touchMove" : "touchStart",
      timestamp: (start + (duration * i) / 6) / 1000,
      touchPoints: [{ x: x + (dx * i) / 6, y: y + (dy * i) / 6 }],
    });
  }
  await page.cdp("Input.dispatchTouchEvent", {
    type: "touchEnd",
    timestamp: (start + duration) / 1000,
    touchPoints: [],
  });
}
async function waitForPanelEntry() {
  // 弹簧入场接近终点时仍有位移，等面板静止后再读取亚像素高度。
  await page.waitForFunction(
    (selector) => {
      const panel = document.querySelector(selector);
      return (
        panel?.dataset.state === "open" &&
        getComputedStyle(panel).transform === "none" &&
        !panel
          .getAnimations()
          .some(
            (animation) =>
              animation.pending || animation.playState === "running",
          )
      );
    },
    sheet,
    { timeout: 4000 },
  );
}
async function interruptDescent(dy, duration) {
  await heightIs(0.85);
  await waitForPanelEntry();
  // 固定在真实 CSS 回落动画的中间帧，再用触摸事件打断，避免依赖机器执行速度。
  const [height, remaining] = await page.evaluate(async () => {
    const panel = document.querySelector(".mobile-phone [role=dialog]");
    panel.querySelector("button").click();
    await new Promise(requestAnimationFrame);
    const animation = panel
      .getAnimations()
      .find((item) => item.transitionProperty === "height");
    if (!animation) throw Error("未开始切档过渡");
    animation.pause();
    animation.currentTime = animation.effect.getTiming().duration * 0.2;
    const height = panel.getBoundingClientRect().height;
    return [
      height,
      height - document.querySelector(".mobile-phone").clientHeight * 0.45,
    ];
  });
  assert.ok(remaining > dy);
  await swipe(handle, 0, dy, duration);
  await heightIs(0.45);
  await waitForPanelEntry();
  console.log(
    "BottomSheet 从 85% 回落到",
    height,
    "px 时下划",
    dy,
    "px /",
    duration,
    "ms，保持打开并停在 45%",
  );
}
async function checkDismissBoundary(frameHeight, origin) {
  await click(".mobile-list button:first-child");
  await heightIs(0.45);
  await waitForPanelEntry();
  const [actual, start] = await page.evaluate(() => [
    document.querySelector(".mobile-phone").clientHeight,
    document
      .querySelector(".mobile-phone [role=dialog]")
      .getBoundingClientRect().height,
  ]);
  assert.equal(actual, frameHeight);
  await swipe(handle, 0, -36, 40);
  await interruptDescent(36, 40);
  for (const delta of [24, 79, 80]) {
    await swipe(handle, 0, delta, delta === 24 ? 30 : 360, origin);
    // 等待完整回弹，避免下一次拖拽从切档中间帧开始。
    await page.waitForFunction(
      (start) => {
        const panel = document.querySelector(".mobile-phone [role=dialog]");
        return (
          panel?.dataset.state === "open" &&
          Math.abs(panel.getBoundingClientRect().height - start) < 0.01 &&
          !panel
            .getAnimations()
            .some((animation) => animation.transitionProperty === "height")
        );
      },
      start,
      { timeout: 4000 },
    );
  }
  await swipe(handle, 0, 81, 360, origin);
  await noPanel();
  console.log(
    "BottomSheet 容器和最低档高度",
    actual,
    start,
    "快划 24px、慢拖 79px / 80px 保持打开，81px 关闭",
  );
}
try {
  await page.cdp("egoAutomated.disable");
  await page.cdp("Runtime.enable");
  await page.cdp("Log.enable");
  await page.events();
  const url = new URL(await page.url());
  url.hash = "mobile";
  await page.cdp("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
  });
  await page.cdp("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 1100,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await page.goto(url.href);
  await page.reload();
  await page.waitForSelector(phone);
  assert.deepEqual(
    await page.evaluate(() => {
      const node = document.querySelector(".mobile-phone");
      return [node.clientWidth, node.clientHeight];
    }),
    [375, 812],
  );
  await page.cdp("Emulation.setTouchEmulationEnabled", { enabled: true });
  await checkDismissBoundary(812);
  await page.cdp("Emulation.setTouchEmulationEnabled", { enabled: false });
  // 将现有 Dock 限制在窄容器里，检查聚焦末项会横向滚动，提示不被裁剪。
  await page.evaluate(() => {
    document.querySelector(".site-dock").style.width = "198px";
  });
  try {
    await page.snapshot();
    await page.focus(".site-dock button:first-child");
    await page.keyboard.press("ArrowLeft");
    await page.waitForFunction(() => {
      const track = document.querySelector(".site-dock .sw-dock-scroll");
      const last = track.lastElementChild;
      return (
        last === document.activeElement &&
        track.scrollLeft > 0 &&
        last.getBoundingClientRect().right <=
          track.getBoundingClientRect().right
      );
    });
    assert.deepEqual(
      await page.evaluate(() => {
        const track = document.querySelector(".site-dock .sw-dock-scroll");
        return [
          track.lastElementChild.offsetWidth,
          getComputedStyle(track).scrollbarWidth,
          getComputedStyle(track).scrollBehavior,
        ];
      }),
      [44, "none", "smooth"],
    );
    // 只接受当前焦点按钮关联的提示，排除仍在退场的前一项。
    await page.waitForFunction(
      () => {
        const last = document.querySelector(
          ".site-dock .sw-dock-scroll",
        ).lastElementChild;
        const tip = document.getElementById(
          last.getAttribute("aria-describedby"),
        );
        return (
          document.activeElement === last &&
          tip?.getAttribute("role") === "tooltip" &&
          tip.textContent === last.getAttribute("aria-label") &&
          !tip.closest("[inert],.site-dock")
        );
      },
      undefined,
      { timeout: 4000 },
    );
    await page.keyboard.press("Escape");
    await page.waitForFunction(
      () => !document.activeElement.hasAttribute("aria-describedby"),
    );
  } finally {
    await page.evaluate(() =>
      document.querySelector(".site-dock").style.removeProperty("width"),
    );
  }
  await page.cdp("Emulation.setDeviceMetricsOverride", {
    width: 375,
    height: 812,
    deviceScaleFactor: 3,
    mobile: true,
  });
  await page.cdp("Emulation.setTouchEmulationEnabled", { enabled: true });
  await page.reload();
  await page.waitForSelector(phone);
  assert.equal(await page.evaluate(() => devicePixelRatio), 3);
  // 跨过 512px 时起止坐标的浮点精度不同，24 和 80 都可能被放大。
  await checkDismissBoundary(514, { y: 500 + 2 / 3 });
  await click(".mobile-list button:first-child");
  await heightIs(0.45);
  await waitForPanelEntry();
  await swipe(handle, 0, -36, 40);
  await heightIs(0.85);
  await waitForPanelEntry();
  await swipe(handle, 0, 36, 40);
  await heightIs(0.45);
  await waitForPanelEntry();
  await swipe(handle, 0, 36, 40);
  await noPanel();
  console.log("BottomSheet 36px 快划升档、降档和关闭通过");
  const layout = await page.evaluate(() => {
    const header = document.querySelector("header nav");
    const box = document.querySelector(".mobile-targets [role=checkbox]");
    return [
      document.documentElement.scrollWidth <= innerWidth,
      header.scrollWidth <= header.clientWidth,
      matchMedia("(pointer: coarse)").matches,
      getComputedStyle(box, "::before").width,
      getComputedStyle(document.documentElement)
        .getPropertyValue("--swell-touch-target")
        .trim(),
    ];
  });
  console.log("375px 触控布局", layout);
  assert.deepEqual(layout, [true, true, true, "44px", "44px"]);
  // 用非零 inset 检验内嵌 WebView 可覆盖的底部安全区。
  assert.equal(
    await page.evaluate(() => {
      const frame = document.querySelector(".mobile-phone");
      const tabs = frame.querySelector("nav");
      const original = parseFloat(getComputedStyle(tabs).paddingBottom);
      frame.style.setProperty("--swell-safe-bottom", "24px");
      const delta = parseFloat(getComputedStyle(tabs).paddingBottom) - original;
      frame.style.removeProperty("--swell-safe-bottom");
      return delta;
    }),
    24,
  );
  // 复制同一套生产样式，在 375px 下验证八个导航项不会被压缩。
  assert.deepEqual(
    await page.evaluate(() => {
      const tabs = document.querySelector(".mobile-phone nav").cloneNode(true);
      while (tabs.childElementCount < 8)
        tabs.append(tabs.lastElementChild.cloneNode(true));
      tabs.style.cssText = "position:fixed;top:0;width:375px;visibility:hidden";
      document.body.append(tabs);
      try {
        return [
          tabs.scrollWidth > tabs.clientWidth,
          [...tabs.children].every(
            (item) => item.offsetWidth >= 44 && item.offsetHeight >= 44,
          ),
          getComputedStyle(tabs).scrollBehavior,
        ];
      } finally {
        tabs.remove();
      }
    }),
    [true, true, "smooth"],
  );
  const before = await page.evaluate(
    () => document.documentElement.dataset.theme,
  );
  await click(".mobile-settings .sw-button");
  await page.waitForFunction(
    (old) => document.documentElement.dataset.theme !== old,
    before,
  );
  await click(".mobile-surfaces button:nth-child(2)");
  await page.waitForSelector(".mobile-phone nav[data-surface=frosted]");
  await click(".mobile-phone nav button:last-child");
  await page.waitForSelector(
    ".mobile-phone nav button:last-child[aria-current=page]",
  );
  await click(".mobile-list button:last-child");
  await page.waitForSelector(".mobile-toast .sw-toast");
  await click(".mobile-list button:first-child");
  await heightIs(0.45);
  assert.equal(
    await page.evaluate(
      () => !!document.querySelector(".mobile-toast .sw-toast"),
    ),
    false,
  );
  await page.keyboard.press("Shift+Tab");
  assert.equal(
    await page.evaluate(
      () => document.activeElement.closest("[role=dialog]") !== null,
    ),
    true,
  );
  await page.keyboard.press("Tab");
  await click(".mobile-phone > div[data-state=open]:not([role])");
  await noPanel();
  await page.waitForFunction(
    () =>
      document.activeElement ===
      document.querySelector(".mobile-list button:first-child"),
  );
  await click(".mobile-list button:first-child");
  await heightIs(0.45);
  await swipe(handle, 0, -165);
  await interruptDescent(95, 360);
  await swipe(handle, 0, 115);
  await noPanel();
  await click(".mobile-list button:last-child");
  await page.waitForSelector(".mobile-toast .sw-toast");
  await click(".mobile-list button:nth-child(2)");
  await page.waitForSelector(sheet);
  await page.waitForFunction(() => {
    const panel = document.querySelector(".mobile-phone [role=dialog]");
    const frame = document.querySelector(".mobile-phone");
    return (
      Math.abs(
        panel.getBoundingClientRect().bottom -
          frame.getBoundingClientRect().bottom,
      ) < 1
    );
  });
  assert.equal(
    await page.evaluate(() => {
      const buttons = [
        ...document.querySelectorAll(".mobile-phone [role=dialog] button"),
      ];
      return (
        !document.querySelector(".mobile-toast .sw-toast") &&
        buttons.every((button) => {
          const rect = button.getBoundingClientRect();
          return button.contains(
            document.elementFromPoint(
              rect.left + rect.width / 2,
              rect.top + rect.height / 2,
            ),
          );
        })
      );
    }),
    true,
  );
  assert.deepEqual(
    await page.evaluate(() =>
      [...document.querySelectorAll(".mobile-phone [role=dialog] button")].map(
        (b) => [b.disabled, b.offsetHeight >= 44],
      ),
    ),
    [
      [false, true],
      [true, true],
      [false, true],
      [false, true],
    ],
  );
  await page.keyboard.press("Escape");
  await noPanel();
  await click(".mobile-list button:last-child");
  await page.waitForSelector(".mobile-toast .sw-toast");
  await click(".mobile-list button:nth-child(2)");
  // 抽屉入场期间按钮仍在移动，等待位置稳定后再点击。
  await waitForPanelEntry();
  await click('role:button[name="加入收藏"]');
  await noPanel();
  await page.waitForSelector(".mobile-toast .sw-toast");
  assert.deepEqual(
    await page.evaluate(() =>
      [...document.querySelectorAll(".mobile-toast [role=status]")].map(
        (node) => node.textContent,
      ),
    ),
    ["手记已收藏"],
  );
  const toast = ".mobile-toast .sw-toast";
  // 跨过 128px 的分数坐标，分别覆盖 20px 被放大和 60px 被缩小。
  for (const [dx, duration, x] of [
    [-20, 30, 139 + 2 / 3],
    [-59, 360, 150 + 1 / 3],
  ]) {
    await swipe(toast, dx, 0, duration, { x });
    await page.waitForFunction(
      (selector) => {
        const item = document.querySelector(selector);
        return (
          item &&
          getComputedStyle(item).translate === "0px" &&
          !item
            .getAnimations()
            .some(
              (animation) =>
                animation.playState === "running" || animation.pending,
            )
        );
      },
      toast,
      { timeout: 4000 },
    );
  }
  await swipe(toast, -60, 0, 360, { x: 150 + 1 / 3 });
  await page.waitForFunction(
    () => !document.querySelector(".mobile-toast .sw-toast"),
  );
  await click(".mobile-list button:last-child");
  await page.waitForSelector(toast);
  await swipe(toast, 36, 0, 40);
  await page.waitForFunction(
    () => !document.querySelector(".mobile-toast .sw-toast"),
  );
  console.log(
    "Toast DPR 3 分数起点快划 20px 和慢拖 59px 保留、60px 关闭、36px 快划关闭通过",
  );
  await click(".mobile-list button:last-child");
  await page.waitForSelector(toast);
  await swipe(".mobile-toast .sw-toast", -110, 0);
  await page.waitForFunction(
    () => !document.querySelector(".mobile-toast .sw-toast"),
  );
  await click(".mobile-settings [role=switch]");
  await click(".mobile-settings .sw-button");
  await page.waitForFunction(
    (old) => document.documentElement.dataset.theme === old,
    before,
  );
  await click(".mobile-surfaces button:last-child");
  await click(".mobile-list button:first-child");
  await heightIs(0.45);
  assert.equal(
    await page.evaluate(
      () =>
        getComputedStyle(document.querySelector(".mobile-phone [role=dialog]"))
          .transitionDuration,
    ),
    "0s",
  );
  await click(handle);
  await heightIs(0.85);
  await page.keyboard.press("Escape");
  await noPanel();
  await click(".mobile-list button:last-child");
  await page.waitForSelector(".mobile-toast .sw-toast");
  await swipe(".mobile-toast .sw-toast", 110, 0);
  await page.waitForFunction(
    () => !document.querySelector(".mobile-toast .sw-toast"),
  );
  await click('header a[aria-label="组件库"]');
  await page.waitForSelector('.site[data-page="gallery"]');
  await click('header a[aria-label="移动端"]');
  await page.waitForSelector(phone);
  const errors = (await page.events()).filter(
    ({ method, params }) =>
      method === "Runtime.exceptionThrown" ||
      (method === "Runtime.consoleAPICalled" && params.type === "error") ||
      (method === "Log.entryAdded" && params.entry.level === "error"),
  );
  assert.deepEqual(errors, []);
  console.log(
    "移动端预览、浅深色、材质、两档拖拽、关闭、Tab、通知双向滑动、减弱动效及导航通过，控制台错误 0",
  );
} finally {
  await page.cdp("Emulation.setTouchEmulationEnabled", { enabled: false });
  await page.cdp("Emulation.clearDeviceMetricsOverride");
  await page.cdp("Emulation.setEmulatedMedia", { features: [] });
}
