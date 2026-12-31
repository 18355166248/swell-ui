// Node 预渲染和浏览器水合共用一棵树，避免把回归用例带入官网入口。
import { createElement as h, Fragment, useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { MeshGradient, SwellMotionProvider } from "@swell/ui/desktop";
import {
  Combobox,
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  Form,
  Input,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@swell/ui/admin";

const options = Array.from({ length: 60 }, (_, index) => ({
  label: "主播" + index,
  value: "owner-" + index,
}));

function Slots({ children }) {
  return children.control;
}
function When({ show, children }) {
  return show ? children : null;
}

function Fixture() {
  const [show, setShow] = useState(true);
  return h(
    Form,
    { onSubmit: (event) => event.preventDefault() },
    h(
      Field,
      { id: "owner-field" },
      h(FieldLabel, null, "主播"),
      h(Combobox, {
        id: "owner",
        name: "owner",
        required: true,
        multiple: true,
        options,
      }),
      h(FieldDescription, { id: "help" }, "按姓名搜索"),
      h(FieldError, null, "请选择主播"),
    ),
    h(
      Field,
      { id: "slot" },
      h(FieldLabel, null, "名称"),
      h(Slots, null, { control: h(Input) }),
      h(
        When,
        { show: false },
        h(FieldDescription, { id: "hint" }, "说明"),
        h(FieldError, { id: "bad" }, "错误"),
      ),
    ),
    h(
      Tabs,
      null,
      h(
        TabsList,
        { "aria-label": "详情" },
        h(TabsTrigger, { value: "disabled", disabled: true }, "不可用"),
        h(TabsTrigger, { value: "first" }, "第一项"),
        show && h(TabsTrigger, { value: "second" }, "第二项"),
        h(TabsTrigger, { value: "last" }, "最后一项"),
      ),
      h(TabsContent, { value: "first", className: "swell:flex" }, "第一面板"),
      show &&
        h(
          TabsContent,
          { value: "second", className: "swell:flex" },
          "第二面板",
        ),
      h(TabsContent, { value: "last", className: "swell:flex" }, "最后面板"),
    ),
    h(
      "button",
      { type: "button", onClick: () => setShow(false) },
      "移除第二项",
    ),
  );
}

// 官网光影回归复用这个手动水合入口，分别检查服务端首帧和水合结果。
export const fixture = h(
  Fragment,
  null,
  h(Fixture),
  h(MeshGradient, { id: "mesh-user", style: { height: 32 } }),
  h(
    SwellMotionProvider,
    { reducedMotion: "never" },
    h(MeshGradient, { id: "mesh-never", style: { height: 32 } }),
  ),
);
if (typeof document !== "undefined") {
  document.getElementById("hydrate").onclick = () => {
    hydrateRoot(document.getElementById("root"), fixture);
  };
}
