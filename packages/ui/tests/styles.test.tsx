import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import {
  AnimatedTabs,
  Checkbox,
  Field,
  Input,
  Switch,
  Textarea,
  cn,
} from "../src/index.js";

it("宿主圆角与阴影覆盖库尺寸，阴影颜色独立保留", () => {
  expect(
    cn(
      "swell:rounded-sw-control swell:shadow-sw-raised swell:shadow-black/20",
      "swell:rounded-md swell:shadow-none",
    ),
  ).toBe("swell:shadow-black/20 swell:rounded-md swell:shadow-none");
  expect(
    cn(
      "swell:rounded-sw-panel swell:shadow-sw-modal",
      "swell:rounded-lg swell:shadow-sm",
    ),
  ).toBe("swell:rounded-lg swell:shadow-sm");
  expect(cn("swell:rounded-l-sw-panel", "swell:rounded-full")).toBe(
    "swell:rounded-full",
  );
});

it("aria-invalid 显式关闭覆盖 Field，语法错误与 error 保持可见", () => {
  render(
    <>
      <Field invalid>
        <Input aria-invalid="false" />
      </Field>
      <Textarea aria-invalid="grammar" />
      <Input error aria-invalid={false} />
    </>,
  );
  const [valid, grammar, error] = screen.getAllByRole("textbox");
  expect(valid).toHaveAttribute("aria-invalid", "false");
  expect(valid.parentElement).toHaveClass("swell:border-sw-line");
  expect(grammar).toHaveAttribute("aria-invalid", "grammar");
  expect(grammar).toHaveClass("swell:border-sw-danger");
  expect(error).toHaveAttribute("aria-invalid", "true");
  expect(error.parentElement).toHaveClass("swell:border-sw-danger");
});

it("勾选、半选与开启态使用强调前景，关闭态滑块保留白色", () => {
  render(
    <>
      <Checkbox checked />
      <Checkbox checked="indeterminate" />
      <Switch defaultChecked />
    </>,
  );
  for (const box of screen.getAllByRole("checkbox"))
    expect(box).toHaveClass("swell:text-sw-on-accent");
  expect(screen.getByRole("switch").querySelector(".sw-thumb")).toHaveClass(
    "swell:bg-white",
    "swell:data-[state=checked]:bg-sw-on-accent",
  );
});

it("分段栏缩窄和同值重载选项时显示选中项，卸载停止观察", () => {
  let resize!: () => void;
  const disconnect = vi.fn();
  const observe = vi.fn();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe = observe;
      disconnect = disconnect;
    },
  );
  try {
    const onValueChange = vi.fn();
    const item = { value: "last", label: "末项" };
    const props = { "aria-label": "分段", value: item.value, onValueChange };
    const { rerender, unmount } = render(
      <AnimatedTabs {...props} items={[item]} />,
    );
    const group = screen.getByRole("group");
    const selected = screen.getByRole("button");
    expect(observe).toHaveBeenCalledWith(group);
    let width = 812;
    Object.defineProperties(group, {
      clientWidth: { get: () => width },
      scrollWidth: { value: 812 },
    });
    vi.spyOn(group, "getBoundingClientRect").mockImplementation(
      () => new DOMRect(0, 0, width, 40),
    );
    vi.spyOn(selected, "getBoundingClientRect").mockImplementation(
      () => new DOMRect(708 - group.scrollLeft, 0, 100, 32),
    );
    resize();
    expect(group.scrollLeft).toBe(0);
    width = 375;
    resize();
    expect(group.scrollLeft).toBe(437);
    group.scrollLeft = 0;
    rerender(
      <AnimatedTabs
        {...props}
        items={[{ value: "first", label: "新增" }, item]}
      />,
    );
    expect(group.scrollLeft).toBe(437);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(selected).not.toHaveFocus();
    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
  }
});
