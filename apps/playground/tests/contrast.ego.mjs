// 从带部署子路径的生产预览首页注入 Ego page，运行方式见 activation.ego.mjs。
const assert = (await import("node:assert/strict")).default;
const home = new URL(".", await page.url());
const click = async (selector) => {
  await page.snapshot({ scope: "full_page" });
  await page.click(selector);
};

// 仅隐藏前景，保留背景图、滤镜、折射、高光及选中底色，按各段文字和图标的可见范围取最差像素。
async function contrast(root, selectors, state = "") {
  await page.waitForSelector(root);
  const { clip, samples } = await page.evaluate(
    async ({ root, selectors }) => {
      const container = document.querySelector(root);
      container.scrollIntoView({
        block: "center",
        inline: "nearest",
        behavior: "instant",
      });
      await new Promise(requestAnimationFrame);
      if (document.documentElement.scrollWidth > innerWidth)
        throw Error(location.hash + " 横向溢出");
      const samples = selectors.flatMap((selector) => {
        const el = selector ? container.querySelector(selector) : container;
        const style = getComputedStyle(el);
        const box = el.getBoundingClientRect();
        const rects =
          el instanceof SVGElement
            ? [box]
            : [...el.childNodes]
                .filter(
                  (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim(),
                )
                .map((n) => {
                  const range = document.createRange();
                  range.selectNodeContents(n);
                  return range.getBoundingClientRect();
                });
        if (
          !rects.length ||
          box.left < 0 ||
          box.right > innerWidth ||
          box.top < 0 ||
          box.bottom > innerHeight
        )
          throw Error(root + " " + selector + " 超出视口或缺少文字");
        return rects.map((r) => ({
          selector,
          color: style.color.match(/\d+/g).map(Number),
          opacity: Number(style.opacity),
          left: Math.ceil(Math.max(box.left, r.left) + scrollX),
          right: Math.floor(Math.min(box.right, r.right) + scrollX),
          top: Math.ceil(r.top + scrollY),
          bottom: Math.floor(r.bottom + scrollY),
        }));
      });
      const x = Math.min(...samples.map((s) => s.left));
      const y = Math.min(...samples.map((s) => s.top));
      const mask = document.createElement("style");
      mask.id = "contrast-mask";
      mask.textContent = `${root} { -webkit-text-fill-color: transparent }
         ${root} * { text-shadow: none !important }
         ${root} .lucide { visibility: hidden }`;
      document.head.append(mask);
      return {
        samples,
        clip: {
          x,
          y,
          scale: 1,
          width: Math.max(...samples.map((s) => s.right)) - x,
          height: Math.max(...samples.map((s) => s.bottom)) - y,
        },
      };
    },
    { root, selectors },
  );
  let png;
  try {
    png = await page.cdp("Page.captureScreenshot", { format: "png", clip });
  } finally {
    await page.evaluate(() =>
      document.querySelector("#contrast-mask").remove(),
    );
  }
  const ratios = await page.evaluate(
    async ({ data, clip, samples }) => {
      const image = new Image();
      image.src = "data:image/png;base64," + data;
      await image.decode();
      const ctx = new OffscreenCanvas(image.width, image.height).getContext(
        "2d",
      );
      ctx.drawImage(image, 0, 0);
      const linear = (v) => {
        const s = v / 255;
        return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      };
      const luminance = (r, g, b) =>
        0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
      return samples.map(({ left, top, right, bottom, color, opacity }) => {
        const pixels = ctx.getImageData(
          left - clip.x,
          top - clip.y,
          right - left,
          bottom - top,
        ).data;
        let min = 21;
        for (let i = 0; i < pixels.length; i += 4) {
          const bg = luminance(pixels[i], pixels[i + 1], pixels[i + 2]);
          const fg = luminance(
            ...color.map((c, j) => c * opacity + pixels[i + j] * (1 - opacity)),
          );
          min = Math.min(
            min,
            (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05),
          );
        }
        return min;
      });
    },
    { data: png.data, clip, samples },
  );
  console.log(root, state, ratios.map((r) => r.toFixed(2)).join(" / "));
  ratios.forEach((ratio, i) =>
    assert.ok(
      ratio >= 4.5,
      root + " " + samples[i].selector + " " + state + " " + ratio,
    ),
  );
}

async function desktop(width) {
  await page.goto(new URL("#desktop", home).href);
  const trigger = '.desktop-heading button[data-material="liquid"]';
  const labels = [".sw-button-label", ".lucide-search"];
  if (width > 375) labels.push("kbd");
  await page.waitForSelector(trigger + '[data-sw-refraction="active"]');
  await page.mouse.move(1, 1, { label: "移出命令按钮" });
  await contrast(trigger, labels, "默认");
  await page.snapshot();
  await page.focus(trigger);
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await contrast(trigger + ":focus-visible", labels, "键盘焦点");
  await page.keyboard.press("Shift+Tab");
  await page.snapshot();
  const [x, y] = await page.evaluate((selector) => {
    const box = document.querySelector(selector).getBoundingClientRect();
    return [box.x + box.width / 2, box.y + box.height / 2];
  }, trigger);
  await page.mouse.move(x, y, { label: "悬停命令按钮" });
  await contrast(trigger + ":hover:not(:focus)", labels, "悬停");
  await page.mouse.down({ label: "按住命令按钮" });
  try {
    await contrast(trigger + ":active", labels, "按压");
  } finally {
    await page.mouse.move(1, 1, { label: "移出命令按钮" });
    await page.mouse.up({ label: "松开鼠标" });
  }
}

async function gallery() {
  await page.goto(new URL("#gallery", home).href);
  const weather = [
    "h3",
    "p",
    ".weather strong",
    ".weather > div > span",
    ".weather .lucide",
  ];
  await contrast("#component-LiquidGlass", weather, "晚霞");
  await click(".weather button");
  await page.waitForSelector('.scenery[data-day="true"]');
  await page.evaluate(() =>
    Promise.all(
      document
        .querySelector(".scenery .landscape")
        .getAnimations()
        .map((a) => a.finished),
    ),
  );
  await contrast("#component-LiquidGlass", weather, "白天");
  await contrast("#component-Popover·Glass", ["h3", "p"]);
  await contrast(".context-note", ["", ".lucide"]);
}

try {
  await page.cdp("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
  });
  await page.goto(new URL("#button-materials/liquid", home).href);
  await page.waitForSelector(
    '.site[data-page="button-materials"][data-material="liquid"]',
  );
  for (const width of [1440, 375]) {
    await page.cdp("Emulation.setDeviceMetricsOverride", {
      width,
      height: width === 375 ? 812 : 940,
      deviceScaleFactor: 1,
      mobile: width === 375,
    });
    for (const theme of ["light", "dark"]) {
      if (
        (await page.evaluate(() => document.documentElement.dataset.theme)) !==
        theme
      )
        await click('.site-dock button[aria-label^="使用"]');
      await page.waitForSelector('html[data-theme="' + theme + '"]');
      console.log(width, theme);
      await desktop(width);
      await gallery();
      await page.goto(new URL("#admin", home).href);
      await page.waitForSelector(".admin-table");
      await click('button[aria-label="选择第 1 行"]');
      await contrast('.admin-table tr[data-selected="true"]', [
        ".admin-episode small",
      ]);
      await page.goto(new URL("#site", home).href);
      await page.waitForSelector(".notebook");
      if (
        width === 375 &&
        (await page.evaluate(
          () => document.querySelector(".notebook").dataset.list === "false",
        ))
      )
        await click(".note-back");
      await contrast('.note-results button[aria-current="true"]', [
        "span",
        "small",
      ]);
      if (width === 375)
        await click('.note-results button[aria-current="true"]');
    }
  }
} finally {
  await page.cdp("Emulation.clearDeviceMetricsOverride");
  await page.cdp("Emulation.setEmulatedMedia", { features: [] });
}
