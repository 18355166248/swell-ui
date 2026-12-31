import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Checkbox, Field, Input, Switch, Textarea, cn } from "../src/index.js";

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
