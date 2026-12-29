// 沿用 activation.ego.mjs 的运行方式，起始页为 /tests/activation.html。
const assert = (await import("node:assert/strict")).default;
const url = new URL(await page.url());
assert.equal(url.pathname, "/tests/activation.html");

for (const kind of ["popover", "modal", "alert"]) {
  url.searchParams.set("focus", kind);
  await page.goto(url.href);
  await page.snapshot();
  await page.click("#trigger");
  await page.waitForFunction(() => {
    const target = document.querySelector("#target");
    return (
      target &&
      target === document.activeElement &&
      getComputedStyle(target.closest('[role$="dialog"]')).transform === "none"
    );
  });
  await page.snapshot();
  const result = await page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame);
    const target = document.querySelector("#target");
    const panel = target.closest('[role$="dialog"]');
    target.click();
    await frame();
    const exiting = panel.inert;
    await frame();
    document.querySelector("#trigger").click();
    await frame();
    return {
      exiting,
      reused: panel.isConnected && !panel.inert,
      focused: document.activeElement === target,
    };
  });
  assert.deepEqual(
    result,
    { exiting: true, reused: true, focused: true },
    kind,
  );
  await page.snapshot();
  await page.click('role:button[name="切换路由"]');
  const next = await page.evaluate(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
    await new Promise(requestAnimationFrame);
    return [
      document.activeElement.id,
      !!document.querySelector('[role$="dialog"]'),
    ];
  });
  assert.deepEqual(next, ["next", false], kind);
  console.log(kind, "两帧重开复用面板并恢复焦点，失活后焦点保留在新路由");
}
