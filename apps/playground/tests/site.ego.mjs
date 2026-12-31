// 在生产预览页运行，先通过 tests/build-admin-fixture.mjs 构建共用水合页。
// 由 Ego 调用方提供 page，运行方式见 activation.ego.mjs。
const assert = (await import("node:assert/strict")).default;
async function click(selector) {
  await page.snapshot({ scope: "full_page" });
  await page.click(selector);
}
const button = (label) => click('button[aria-label="' + label + '"]');
async function checkLayout(id) {
  await page.waitForFunction(
    (id) => document.querySelector(".site")?.dataset.page === id,
    id,
  );
  const fits = await page.evaluate(() => {
    const header = document.querySelector("header nav");
    const dock = document.querySelector(".site-dock").getBoundingClientRect();
    const visible = [...document.querySelectorAll(".site-dock button")].every(
      (button) => {
        const r = button.getBoundingClientRect();
        return button.contains(
          document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
        );
      },
    );
    return [
      document.documentElement.scrollWidth <= innerWidth,
      header.scrollWidth <= header.clientWidth,
      dock.left >= 0 && dock.right <= innerWidth && dock.bottom <= innerHeight,
      visible,
    ];
  });
  assert.deepEqual(fits, [true, true, true, true], id);
}
async function checkMesh(moving) {
  await page.waitForFunction((active) => {
    const layer = document.querySelector(
      '.wave-mesh[data-variant="ocean"] > [aria-hidden="true"]',
    );
    return layer?.dataset.moving === String(active);
  }, moving);
  const mesh = await page.evaluate(() => {
    const layer = document.querySelector(".wave-mesh > .sw-mesh-layer");
    const spots = [...layer.querySelectorAll(".sw-mesh-field > span")];
    const style = getComputedStyle(layer);
    return {
      visible: layer.clientWidth > 0 && layer.clientHeight > 0,
      clipped: style.overflow === "hidden" && style.pointerEvents === "none",
      colors: spots.map((spot) => getComputedStyle(spot).color),
      animations: spots.map((spot) => getComputedStyle(spot).animationName),
    };
  });
  assert.ok(mesh.visible && mesh.clipped);
  assert.equal(new Set(mesh.colors).size, 4);
  assert.deepEqual(
    mesh.animations,
    Array(4).fill(moving ? "sw-mesh-flow" : "none"),
  );
  return mesh.colors;
}

async function checkServerMesh() {
  const home = new URL(".", await page.url());
  await page.cdp("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await page.goto(new URL("tests/admin/index.html", home).href);
  const states = () =>
    page.evaluate(() =>
      ["mesh-user", "mesh-never"].map((id) => {
        const layer = document.querySelector("#" + id + " .sw-mesh-layer");
        return [
          layer.dataset.moving,
          layer.getAnimations({ subtree: true }).length,
        ];
      }),
    );
  // 水合前 user 的服务端快照允许播放，浏览器必须已通过媒体查询停掉动画。
  assert.deepEqual(await states(), [
    ["true", 0],
    ["true", 4],
  ]);
  await click("#hydrate");
  await page.waitForSelector('#mesh-user [data-moving="false"]');
  assert.deepEqual(await states(), [
    ["false", 0],
    ["true", 4],
  ]);
  console.log("系统减弱动效下，水合前后 user 静止、never 持续播放");
  await page.goto(home.href);
}

async function checkPreviewContrast(material, motion) {
  // 暂时隐藏字形，直接采样文字范围内叠加了浪面、折射及玻璃高光的实际像素。
  const { clip, color, theme } = await page.evaluate(() => {
    const label = document.querySelector(".site-intro button .sw-button-label");
    const range = document.createRange();
    range.selectNodeContents(label.firstChild);
    const r = range.getBoundingClientRect();
    label.style.visibility = "hidden";
    return {
      clip: {
        x: Math.ceil(r.x + scrollX),
        y: Math.ceil(r.y + scrollY),
        width: Math.floor(r.width),
        height: Math.floor(r.height),
        scale: 1,
      },
      color: getComputedStyle(label).color,
      theme: document.documentElement.dataset.theme,
    };
  });
  let png;
  try {
    png = await page.cdp("Page.captureScreenshot", { format: "png", clip });
  } finally {
    await page.evaluate(() =>
      document
        .querySelector(".site-intro button .sw-button-label")
        .style.removeProperty("visibility"),
    );
  }
  assert.equal(color, "rgb(255, 255, 255)");
  const ratio = await page.evaluate(async (data) => {
    const image = new Image();
    image.src = "data:image/png;base64," + data;
    await image.decode();
    const { width, height } = image;
    const ctx = new OffscreenCanvas(width, height).getContext("2d");
    ctx.drawImage(image, 0, 0);
    const pixels = ctx.getImageData(0, 0, width, height).data;
    const linear = (v) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    let brightest = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      const y =
        0.2126 * linear(pixels[i]) +
        0.7152 * linear(pixels[i + 1]) +
        0.0722 * linear(pixels[i + 2]);
      brightest = Math.max(brightest, y);
    }
    return 1.05 / (brightest + 0.05);
  }, png.data);
  console.log("组合预览最小对比度", theme, material, motion, ratio.toFixed(2));
  assert.ok(ratio >= 4.5, "组合预览白字对比度不足");
}

async function checkMaterials() {
  const seen = new Set();
  for (let i = 0; i < 4; i++) {
    await click('.site-dock button[aria-label^="切换材质"]');
    await checkLayout("site");
    const material = await page.evaluate(
      () => document.querySelector(".signal-controls button").dataset.material,
    );
    seen.add(material);
    await page.waitForSelector(
      '.site-intro button[data-material="' + material + '"]',
    );
    if (material !== "glass" && material !== "liquid") continue;
    if (material === "liquid")
      await page.waitForSelector(
        '.site-intro button[data-sw-refraction="active"]',
      );
    await checkPreviewContrast(material, "no-preference");
    await page.cdp("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    await checkMesh(false);
    await checkPreviewContrast(material, "reduce");
    await page.cdp("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
    });
    await checkMesh(true);
  }
  assert.deepEqual([...seen].sort(), ["default", "frosted", "glass", "liquid"]);
}

async function checkExpandedReturn(top) {
  assert.ok(top > 0);
  for (const back of [true, false]) {
    await button("放大预览");
    await page.waitForSelector('[data-expanded="true"] .project-board');
    await click('header a[aria-label="组件库"]');
    await checkLayout("gallery");
    if (back) await page.evaluate(() => history.back());
    else await click('header a[aria-label="组合预览"]');
    await page.waitForSelector('[data-expanded="false"] .project-board');
    const [hash, restored] = await page.evaluate(() => [
      location.hash,
      scrollY,
    ]);
    assert.equal(hash, "#site/board");
    assert.ok(Math.abs(restored - top) < 2, `看板返回 ${top} → ${restored}`);
    console.log(back ? "浏览器后退" : "顶栏返回", top, restored);
  }
}
async function checkNoteScroll() {
  await click(".note-back");
  await page.waitForSelector(
    '.note-results button:first-child[aria-current="true"]',
  );
  await click('.site-dock button[aria-label^="使用"]');
  await page.waitForSelector('header .site-island[aria-label^="已切换"]');
  const bottom = await page.evaluate(() => {
    const list = document.querySelector(".note-results");
    list.scrollTop = list.scrollHeight;
    return list.scrollTop;
  });
  assert.ok(bottom > 0);
  await page.waitForSelector('header .site-island[data-state="idle"]');
  const after = await page.evaluate(
    () => document.querySelector(".note-results").scrollTop,
  );
  assert.equal(after, bottom);
  console.log("主题提示消失前后", bottom, after);
  await click('.note-results button[aria-current="true"]');
  await page.waitForSelector(".note-reader article");
}
async function checkExhibits() {
  await page.evaluate(() =>
    document.querySelector(".exhibits").scrollIntoView({ block: "start" }),
  );
  for (const name of [
    "RippleButton",
    "ShimmerButton",
    "TiltCard3D",
    "NumberCounter",
  ]) {
    await button("体验 " + name);
    await page.waitForFunction(() => {
      const panel = document.querySelector(".exhibit-panel");
      return (
        panel?.contains(document.activeElement) &&
        getComputedStyle(panel).transform === "none"
      );
    });
    assert.equal(
      await page.evaluate(() => {
        const panel = document.querySelector(".exhibit-panel");
        const r = panel.getBoundingClientRect();
        return (
          r.left >= 0 &&
          r.right <= innerWidth &&
          r.bottom <= innerHeight &&
          r.top >= 0 &&
          panel.scrollWidth <= panel.clientWidth
        );
      }),
      true,
      name,
    );
    await click(".exhibit-stage button:last-child");
    if (name === "NumberCounter") {
      await click('role:button[name="真实折射"]');
      await page.waitForSelector(
        ".exhibit-stage button[data-sw-refraction=active]",
      );
      assert.ok(
        await page.evaluate(() =>
          document
            .querySelector(".exhibit-panel pre")
            .innerText.includes('material="liquid"'),
        ),
      );
      await button("复制示例代码");
      await page.waitForSelector(
        '.exhibit-panel button[aria-label="已复制到剪贴板"]',
      );
      await page.keyboard.press("Escape");
    } else await button("关闭示例");
    await page.waitForFunction(
      (name) =>
        !document.querySelector("[role=dialog]") &&
        document.activeElement.getAttribute("aria-label") === "体验 " + name,
      name,
    );
  }
}
async function checkDiagram() {
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await page.waitForFunction(
    () =>
      document.querySelector(".site-trace > div:first-child > div:last-child")
        .style.top === "100%",
  );
  const result = await page.evaluate(() => {
    const root = document.querySelector(".platforms");
    const box = root.getBoundingClientRect();
    const nodes = root.querySelectorAll(".platform-node");
    const paths = [...root.querySelectorAll(":scope > svg > path")];
    const aligned = paths.every((path, i) => {
      const point = path.getPointAtLength(path.getTotalLength());
      const node = nodes[i].getBoundingClientRect();
      return (
        Math.abs(point.x + box.x + root.clientLeft - node.x - node.width / 2) <
          1 &&
        Math.abs(point.y + box.y + root.clientTop - node.y - node.height / 2) <
          1
      );
    });
    return [
      paths.length,
      aligned,
      root.querySelectorAll("animate").length,
      box.bottom <
        document.querySelector(".site-dock").getBoundingClientRect().top,
    ];
  });
  assert.deepEqual(result, [4, true, 12, true]);
}

try {
  await page.cdp("egoAutomated.disable");
  await page.cdp("Runtime.enable");
  await page.cdp("Log.enable");
  await page.events();
  await page.cdp("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
  });
  for (const width of [1440, 375]) {
    await page.cdp("Emulation.setDeviceMetricsOverride", {
      width,
      height: width === 375 ? 812 : 940,
      deviceScaleFactor: 1,
      mobile: width === 375,
    });
    await page.goto(new URL("#site", await page.url()).href);
    await page.reload();
    await checkLayout("site");
    if (
      await page.evaluate(
        () => !!document.querySelector('button[aria-label="播放光效"]'),
      )
    )
      await button("播放光效");
    const palette = await checkMesh(true);
    await button("暂停光效");
    await checkMesh(false);
    await button("播放光效");
    await button("暂停采样");
    await click('role:button[name="10 Hz"]');
    await page.waitForSelector('header button[aria-label="采样频率 +10 Hz"]');
    if (width > 375) {
      const point = await page.evaluate(() => {
        const r = document
          .querySelector(".signal-card")
          .getBoundingClientRect();
        return [r.left + 40, r.top + 40];
      });
      await page.mouse.move(...point);
      await page.waitForFunction(() =>
        getComputedStyle(
          document.querySelector(".signal-card"),
        ).transform.startsWith("matrix3d"),
      );
    }
    await checkMaterials();
    const before = await page.evaluate(
      () => document.documentElement.dataset.theme,
    );
    await click('.site-dock button[aria-label^="使用"]');
    await page.waitForFunction(
      (old) => document.documentElement.dataset.theme !== old,
      before,
    );
    const switched = await checkMesh(true);
    assert.notDeepEqual(switched, palette);
    await page.cdp("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    assert.deepEqual(await checkMesh(false), switched);
    await page.cdp("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
    });
    await checkMesh(true);
    await checkMaterials();
    await click('role:button[name="组合预览"]');
    await click('role:button[name="项目看板"]');
    await page.waitForSelector(".project-board");
    const top = await page.evaluate(() => scrollY);
    if (width === 375) await checkExpandedReturn(top);
    await button("放大预览");
    await page.waitForFunction(() => !document.querySelector(".site-dock"));
    await page.keyboard.press("Escape");
    await page.waitForFunction(
      (y) =>
        Math.abs(scrollY - y) < 2 && !!document.querySelector(".site-dock"),
      top,
    );
    await click('role:button[name="笔记工作台"]');
    await page.waitForSelector(".notebook");
    if (width === 375) await checkNoteScroll();
    await checkExhibits();
    await checkDiagram();
    await button("前往组件库");
    await checkLayout("gallery");
    await click('.catalog-tabs a[href="#gallery/forms"]');
    await page.waitForSelector("#component-Input");
    await click('a[aria-label="按钮材质"]');
    await checkLayout("button-materials");
    await click('role:button[name="磨砂"]');
    await page.waitForFunction(
      () => location.hash === "#button-materials/frosted",
    );
    await button("前往动效实验室");
    await checkLayout("lab");
    await page.waitForSelector('.lab .actions button[data-material="frosted"]');
    await click('a[aria-label="Swell UI 首页"]');
    await checkLayout("site");
    await page.waitForSelector(
      '.signal-controls button[data-material="frosted"]',
    );
    console.log(
      width,
      before,
      "液态光影、减弱动效、主题切换、四视图、四材质、四个弹窗、复制、预览复位、连线和滚动通过",
    );
  }
  await checkServerMesh();
  const errors = (await page.events()).filter(
    ({ method, params }) =>
      method === "Runtime.exceptionThrown" ||
      (method === "Runtime.consoleAPICalled" && params.type === "error") ||
      (method === "Log.entryAdded" && params.entry.level === "error"),
  );
  console.log("控制台错误", errors.length);
  assert.deepEqual(errors, []);
} finally {
  await page.cdp("Emulation.clearDeviceMetricsOverride");
  await page.cdp("Emulation.setEmulatedMedia", { features: [] });
}
