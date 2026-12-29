// 沿用 activation.ego.mjs 的运行方式，起始页为 Playground 首页。
const assert = (await import("node:assert/strict")).default;
const motion = (value) =>
  page.cdp("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value }],
  });

// 用真实产物的胶囊样式验证换行，副本不干扰 React 管理的内容。
async function checkNarrowIsland() {
  const result = await page.evaluate(() => {
    const sample = document
      .querySelector('button[aria-label="切换播放状态"]')
      .cloneNode(true);
    sample.style.width = "160px";
    sample.style.position = "absolute";
    const content = sample.firstElementChild;
    content.textContent = "1234567890".repeat(8);
    document.body.append(sample);
    try {
      const range = document.createRange();
      range.selectNodeContents(content);
      return {
        wraps: range.getClientRects().length > 1,
        fits:
          sample.scrollWidth <= sample.clientWidth &&
          content.scrollWidth <= content.clientWidth,
      };
    } finally {
      sample.remove();
    }
  });
  assert.deepEqual(result, { wraps: true, fits: true });
}

try {
  await motion("no-preference");
  await page.reload();
  await page.snapshot();
  await page.evaluate(() =>
    document.querySelector("#interactions").scrollIntoView(),
  );
  await page.snapshot();
  const shelf = 'button[aria-label="书架"]';
  await page.hover(shelf);
  await page.waitForSelector('[role="tooltip"]');
  const scales = await page.evaluate(() =>
    [
      ...document.querySelectorAll("#interactions [role=group] button span"),
    ].map((el) => new DOMMatrix(getComputedStyle(el).transform).a),
  );
  assert.ok(scales[1] > scales[2] && scales[2] > scales[3]);
  await checkNarrowIsland();
  await motion("reduce");
  await page.waitForFunction(
    () => !document.querySelector("#interactions animate"),
  );
  await page.snapshot();
  await page.hover('button[aria-label="播客"]');
  await checkNarrowIsland();
  await motion("no-preference");
  await page.waitForFunction(
    () => !!document.querySelector(".sync-beams animate"),
  );
  await page.snapshot();
  assert.equal(
    await page.evaluate(
      () =>
        getComputedStyle(
          document.querySelector('button[aria-label="书架"] span'),
        ).transform,
    ),
    "none",
  );
  await page.click(shelf);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await page.waitForFunction(
    () => document.querySelector("#interactions output").textContent === "播客",
  );

  await page.click("button.journey-cover");
  await page.waitForFunction(() => {
    const panel = document.querySelector('[role="dialog"]');
    return (
      panel?.contains(document.activeElement) &&
      getComputedStyle(panel).transform === "none"
    );
  });
  const result = await page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame);
    const panel = document.querySelector('[role="dialog"]');
    document.querySelector('button[aria-label="关闭游记"]').click();
    await frame();
    const inert = panel.inert;
    await frame();
    document.querySelector("button.journey-cover").click();
    await frame();
    return {
      inert,
      reused: panel.isConnected && !panel.inert,
      focused: panel.contains(document.activeElement),
    };
  });
  assert.deepEqual(result, { inert: true, reused: true, focused: true });
  await page.keyboard.press("Escape");
  await page.waitForFunction(
    () =>
      !document.querySelector('[role="dialog"]') &&
      document.activeElement.matches("button.journey-cover"),
  );
  console.log("Dock 键盘、距离缩放和弹窗退出重开通过");

  await page.snapshot();
  const island = 'button[aria-label="切换播放状态"]';
  await page.click(island);
  await page.waitForFunction(
    () =>
      document.querySelector("#interactions [data-state=playing]") &&
      document.querySelector(".sync-beams animate"),
  );
  await motion("reduce");
  await page.snapshot();
  await page.waitForFunction(
    () => !document.querySelector("#interactions animate"),
  );
  await page.click(island);
  await page.hover(shelf);
  await page.waitForSelector('[role="tooltip"]');
  assert.deepEqual(
    await page.evaluate(() => {
      const capsule = document.querySelector(
        "#interactions [data-state=sleep]",
      );
      return [
        getComputedStyle(capsule.firstElementChild).display,
        getComputedStyle(
          document.querySelector('button[aria-label="书架"] span'),
        ).transform,
        getComputedStyle(document.querySelector(".audio-pass").parentElement)
          .perspective,
        document.querySelectorAll(".sync-beams > svg > path").length,
      ];
    }),
    ["flex", "none", "none", 2],
  );
  await motion("no-preference");
  await page.waitForFunction(
    () => !!document.querySelector(".sync-beams animate"),
  );
  console.log("灵动岛、连线和透视卡片运行时切换动效通过");
} finally {
  await page.cdp("Emulation.setEmulatedMedia", { features: [] });
}
