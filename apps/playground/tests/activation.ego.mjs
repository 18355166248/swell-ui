// 在 Playground 开发服务的 /tests/activation.html 上运行。由 Ego 调用方提供当前任务的 page。
// pnpm dev 后，把当前 Ego 任务的测试页导航到上述路径，替换下例中的任务名和页面编号。
// { echo 'const page = (await useTaskSpace("任务名")).page("p2");'; cat apps/playground/tests/activation.ego.mjs; } | ego-browser nodejs
const assert = (await import("node:assert/strict")).default;

assert.equal(new URL(await page.url()).pathname, "/tests/activation.html");

async function reset() {
  await page.reload();
  await page.snapshot();
}

async function result(id) {
  return page.evaluate(async (id) => {
    // 等待 Motion 的 postRender 回调，避免漏掉 onTap。
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
    const control = document.getElementById(id);
    return {
      events: document.querySelector("output").textContent,
      expanded: control.getAttribute("aria-expanded"),
      value: control.textContent,
      focused: document.activeElement === control,
      menu: !!document.querySelector('[role="menu"]:not([inert])'),
      hash: location.hash,
    };
  }, id);
}

for (const id of ["native", "button", "link"]) {
  await reset();
  await page.focus("#" + id);
  await page.keyboard.press("Enter");
  const state = await result(id);
  assert.equal(state.events, "open", id);
  assert.equal(state.expanded, "true", id);
  assert.ok(state.menu, id);
  console.log(id, "Enter 仅展开一次");
}

for (const id of ["disabled", "loading", "tap"]) {
  await reset();
  // Ego 会拒绝对 aria-disabled 元素调用 page.click，改用鼠标真实命中控件。
  const point = await page.evaluate((id) => {
    const node = document.getElementById(id);
    const rect = node.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      tabIndex: node.tabIndex,
      disabled: node.ariaDisabled,
    };
  }, id);
  assert.equal(point.tabIndex, -1);
  assert.equal(point.disabled, "true");
  for (const button of ["left", "right"]) {
    await page.mouse.click(point.x, point.y, {
      button,
      label: "检查禁用链接菜单",
    });
    assert.equal((await result(id)).events, "", id + " " + button);
  }
  await page.evaluate((id) => document.getElementById(id).focus(), id);
  for (const key of ["Space", "Enter", "ArrowDown"]) {
    assert.ok((await result(id)).focused, id);
    await page.keyboard.press(key);
    const state = await result(id);
    assert.equal(state.events, "", id + " " + key);
    assert.equal(state.hash, "");
    assert.ok(!state.menu);
  }
  console.log(id, "无菜单、点击、跳转或 onTap");
}

for (const id of ["flat", "composed"]) {
  await reset();
  await page.focus("#" + id);
  await page.keyboard.press("ArrowDown");
  await page.waitForFunction(() => document.activeElement?.role === "option");
  await page.keyboard.press("ArrowDown");
  await page.waitForFunction(
    () => document.activeElement?.textContent === "深色",
  );
  await page.keyboard.press("Enter");
  await page.waitForFunction(
    () => !document.querySelector('[role="listbox"]'),
    undefined,
    { timeout: 2000 },
  );
  const state = await result(id);
  assert.equal(state.expanded, "false", id);
  assert.ok(state.focused, id);
  assert.equal(state.value, "深色");
  assert.deepEqual(state.events.split(",").sort(), ["b", "close", "open"]);
  console.log(id, "Enter 选值一次并保持关闭，焦点恢复");
}
