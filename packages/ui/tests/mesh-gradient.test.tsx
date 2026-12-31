import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { MeshGradient, SwellMotionProvider } from "../src/index.js";
import { MeshGradient as DesktopMeshGradient } from "../src/desktop.js";

afterEach(() => {
  vi.unstubAllGlobals();
});

function pointer(fine = true) {
  const mouse = Object.assign(new EventTarget(), { matches: fine });
  const motion = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal("matchMedia", (query: string) =>
    query === "(pointer: fine)" ? mouse : motion,
  );
  vi.stubGlobal(
    "PointerEvent",
    class extends MouseEvent {
      pointerType: string;
      constructor(type: string, init: PointerEventInit) {
        super(type, init);
        this.pointerType = init.pointerType ?? "mouse";
      }
    },
  );
  return mouse;
}

it("默认海洋配色可服务端渲染，装饰层与可交互内容分离", () => {
  expect(DesktopMeshGradient).toBe(MeshGradient);
  expect(renderToString(<MeshGradient interactive />)).toContain(
    'data-variant="ocean"',
  );
  const ref = createRef<HTMLDivElement>();
  const click = vi.fn();
  render(
    <MeshGradient
      ref={ref}
      className="preview"
      data-theme="light"
      aria-label="预览"
    >
      <button onClick={click}>继续</button>
    </MeshGradient>,
  );
  const root = screen.getByLabelText("预览");
  expect(ref.current).toBe(root);
  expect(root).toHaveClass("preview", "swell:isolate");
  expect(root).toHaveAttribute("data-theme", "light");
  const layer = root.firstElementChild as HTMLElement;
  expect(layer).toHaveAttribute("aria-hidden", "true");
  expect(layer).toHaveClass(
    "swell:pointer-events-none",
    "swell:overflow-hidden",
  );
  expect(layer.style.getPropertyValue("--sw-mesh-period")).toBe("16s");
  expect(layer.style.getPropertyValue("--sw-mesh-blur")).toBe("24px");
  fireEvent.click(screen.getByRole("button"));
  expect(click).toHaveBeenCalledOnce();
});

it("主题容器和预设可切换，2–4 色覆盖预设并支持流速、模糊设置", () => {
  const { container, rerender } = render(
    <MeshGradient variant="cream" className="dark" />,
  );
  const root = container.firstElementChild!;
  const layer = root.firstElementChild as HTMLElement;
  const colors = () =>
    [...layer.querySelectorAll("span")].map((spot) => spot.style.color);
  expect(root).toHaveClass("dark");
  expect(root).toHaveAttribute("data-variant", "cream");
  rerender(
    <MeshGradient
      variant="aurora"
      data-theme="dark"
      colors={["red", "blue"]}
      speed={2}
      blur={0}
    />,
  );
  expect(root).toHaveAttribute("data-theme", "dark");
  expect(root).toHaveAttribute("data-variant", "aurora");
  expect(layer.style.getPropertyValue("--sw-mesh-period")).toBe("8s");
  expect(layer.style.getPropertyValue("--sw-mesh-blur")).toBe("0px");
  expect(colors()).toEqual(["red", "blue", "red", "blue"]);
  const custom = ["gold", "blue", "red", "green"] as const;
  rerender(<MeshGradient variant="custom" colors={custom} />);
  expect(root).toHaveAttribute("data-variant", "custom");
  expect(colors()).toEqual(custom);
  rerender(<MeshGradient colors={["red"]} speed={0} />);
  expect(colors()).toEqual(["", "", "", ""]);
  expect(layer).toHaveAttribute("data-moving", "false");
});

it("仅精细鼠标视差响应，离开、切换指针与卸载时清理，保留容器回调", () => {
  const fine = pointer(false);
  const remove = vi.spyOn(fine, "removeEventListener");
  const move = vi.fn();
  const { container, unmount } = render(
    <MeshGradient interactive onPointerMove={move} />,
  );
  const root = container.firstElementChild!;
  const field = root.querySelector<HTMLElement>(".sw-mesh-field")!;
  vi.spyOn(root, "getBoundingClientRect").mockReturnValue(
    new DOMRect(10, 20, 100, 100),
  );
  const track = (pointerType = "mouse") =>
    fireEvent.pointerMove(root, { pointerType, clientX: 110, clientY: 20 });
  track();
  expect(move).toHaveBeenCalledOnce();
  expect(field.style.transform).toBe("");
  fine.matches = true;
  fine.dispatchEvent(new Event("change"));
  track("touch");
  expect(field.style.transform).toBe("");
  track();
  expect(field.style.transform).toBe("translate3d(3%, -3%, 0)");
  fireEvent.pointerLeave(root);
  expect(field.style.transform).toBe("");
  track();
  fine.matches = false;
  fine.dispatchEvent(new Event("change"));
  expect(field.style.transform).toBe("");
  fine.matches = true;
  fine.dispatchEvent(new Event("change"));
  track();
  unmount();
  expect(remove).toHaveBeenCalledWith("change", expect.any(Function));
  track();
  expect(field.style.transform).toBe("");
});

it("减弱动效时停止流动并立即复位已有视差", () => {
  pointer();
  const scene = (reduced: boolean) => (
    <SwellMotionProvider reducedMotion={reduced ? "always" : "never"}>
      <MeshGradient interactive />
    </SwellMotionProvider>
  );
  const { container, rerender } = render(scene(false));
  const root = container.firstElementChild!;
  const layer = root.firstElementChild as HTMLElement;
  const field = layer.firstElementChild as HTMLElement;
  vi.spyOn(root, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, 0, 200, 200),
  );
  fireEvent.pointerMove(root, { clientX: 150, clientY: 50 });
  expect(field.style.transform).not.toBe("");
  rerender(scene(true));
  expect(layer).toHaveAttribute("data-moving", "false");
  expect(layer.style.getPropertyValue("--sw-mesh-period")).toBe("");
  expect(field.style.transform).toBe("");
  fireEvent.pointerMove(root, { clientX: 150, clientY: 50 });
  expect(field.style.transform).toBe("");
  expect(field.children).toHaveLength(4);
});

it("系统减弱动效时 SSR 标明偏好，水合无告警且 never 仍流动", () => {
  const media = Object.assign(new EventTarget(), { matches: true });
  vi.stubGlobal("matchMedia", () => media);
  const tree = (
    <>
      <MeshGradient />
      <SwellMotionProvider reducedMotion="never">
        <MeshGradient />
      </SwellMotionProvider>
    </>
  );
  const host = document.createElement("div");
  host.innerHTML = renderToString(tree);
  const [user, never] = host.querySelectorAll(".sw-mesh-layer");
  expect(user).toHaveAttribute("data-motion", "user");
  expect(never).toHaveAttribute("data-motion", "never");
  // 服务端没有 matchMedia，此时由 CSS 根据 data-motion 选择是否播放。
  expect(user).toHaveAttribute("data-moving", "true");
  expect(never).toHaveAttribute("data-moving", "true");
  const error = vi.spyOn(console, "error");
  const recover = vi.fn();
  render(tree, { container: host, hydrate: true, onRecoverableError: recover });
  expect(user).toHaveAttribute("data-moving", "false");
  expect(never).toHaveAttribute("data-moving", "true");
  expect(recover).not.toHaveBeenCalled();
  expect(error).not.toHaveBeenCalled();
});
