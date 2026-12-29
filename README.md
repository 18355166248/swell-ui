# swell-ui

面向 React 19 应用的组件库。Web、Tauri、Electron、Capacitor 和 Chrome 扩展的 React 渲染层可共用同一套组件和 CSS。

## 本地运行

使用 Node 20.19+ 或 22.12+ 和 pnpm 10。在仓库根目录执行以下命令。

```sh
pnpm install
pnpm dev
```

打开终端打印的地址，默认是 http://localhost:5173/ 。拖动刚度、阻尼或质量滑块可查看弹簧在第一秒内的位移曲线。松开滑块或点击「播放」可对比当前弹簧与默认预设，点击「查看代码」可查看示例。

## 接入

`packages/ui` 构建后提供 ESM、类型声明和独立 CSS。工作区内的应用将 `@swell/ui` 声明为 `workspace:*` 依赖，宿主提供 React 和 React DOM 19。其他项目可在构建后通过 `pnpm --filter @swell/ui pack` 生成本地包安装，无需配置 Tailwind 扫描。

```tsx
import "@swell/ui/styles.css";
import { Button, SwellMotionProvider, Switch } from "@swell/ui";

export function App() {
  return (
    <SwellMotionProvider>
      <Button variant="primary">保存</Button>
      <Switch aria-label="启用同步" defaultChecked />
    </SwellMotionProvider>
  );
}
```

- 在 `html` 上设置 `data-theme="light"` 或 `data-theme="dark"`，使挂载到 body 的弹窗也能继承主题。局部主题可通过 `DialogContent.container` 指定挂载节点。
- `Button` 的 `loading` 会禁用点击，`success` 展示完成图标。切换期间保持 `children` 不变即可保留原宽度。图标按钮与开关请提供可访问名称。
- `CopyButton` 依赖宿主的 `navigator.clipboard.writeText`。WebView 或扩展环境需确认权限和安全上下文，拒绝访问时可用 `onCopyError` 提供手动复制入口。
- `Card` 是布局容器，`interactive` 提供悬停反馈。实际操作请使用语义化按钮或链接。
- `SwellMotionProvider` 跟随系统减少动态效果设置。可单独导入 `press`、`spring`、`easeOut` 与 `cn`。
- `Button` 和 `Card` 支持原生元素的 ref、常用属性和事件。共用的 `SwellMotionProps` 包含 `initial`、`animate`、`exit`、`whileHover`、`whileTap`、`layout`、`onTap` 和 `transition`。`transition.ease` 可传 `"easeOut"` 等标准缓动名或四个数字组成的贝塞尔曲线参数。
- 内部 Tailwind 工具类使用 `swell:` 前缀。宿主通过 `className` 传入自己的工具类即可覆盖默认布局。

## 场景按钮

Playground 选择「按钮与微交互」，在「Button」右上角切换样式，也可以直接操作三个场景。

- **文件上传**。点「换一张」切换示例图片，再点「上传图片」体验 `variant="raised"` 的轻立体按压、文字扫光和完成反馈。示例只用计时器模拟上传。实际接入由业务传入 `loading` 和 `success`，提供 `startIcon` 时只替换前置图标，省略时沿用整段内容切换。
- **新手引导**。`variant="cta"` 自带箭头，悬停、键盘聚焦或按压时向前移动。点击逐步浏览，最后可重新体验。
- **笔记工具栏**。用 `ButtonGroup` 组合独立的 `clean` 按钮，通过 `aria-pressed` 控制选中态。点浮动铅笔修改标题，回车保存，Esc 取消。`variant="floating"` 的位置由宿主布局决定。

```tsx
import { useState } from "react";
import { Button, ButtonGroup, CopyButton } from "@swell/ui";
import { Pin } from "lucide-react";

export function NoteActions({ title }: { title: string }) {
  const [pinned, setPinned] = useState(false);
  return (
    <ButtonGroup aria-label="笔记操作">
      <Button
        variant="clean"
        size="icon"
        aria-label="置顶笔记"
        aria-pressed={pinned}
        onClick={() => setPinned(!pinned)}
      >
        <Pin />
      </Button>
      <CopyButton variant="clean" text={title} aria-label="复制标题" />
    </ButtonGroup>
  );
}
```

## 验证

```sh
pnpm typecheck
pnpm build
pnpm test
pnpm format:check
pnpm test:consumer
```

开发预览直接使用组件源码。生产构建先生成 `packages/ui/dist`，再通过包的公开入口构建 `apps/playground/dist`。Vitest 限制为单 worker。

`pnpm test:consumer` 需在构建后运行。它把 `pnpm pack` 的压缩包解到独立临时目录，链接本仓锁定的依赖，分别用 NodeNext 和 Bundler 完整检查类型及 CSS 副作用导入，并检查 CSS 是否包含未隔离的通用选择器。结束时自动清理临时目录。
