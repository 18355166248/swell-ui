# swell-ui 0.4.0

面向 React 19 应用的组件库。Web、Tauri、Electron、Capacitor 和 Chrome 扩展的 React 渲染层可共用同一套组件和 CSS。

## 本地运行

使用 Node 20.19+ 或 22.12+ 和 pnpm 10。在仓库根目录执行以下命令。

```sh
pnpm install
pnpm dev
```

打开终端打印的地址，默认是 http://localhost:5173/ 。首页的波形使用模拟采样。向下滚动可操作笔记工作台与项目看板、展开组件展台并复制当前材质的 JSX 片段，最后可查看跨端复用示意图。

顶部导航和底部 Dock 均可进入组合预览、组件库（`/#gallery`）、按钮材质（`/#button-materials`）、移动端（`/#mobile`）、后台（`/#admin`）、桌面（`/#desktop`）与动效实验室（`/#lab`）。Dock 的图层按钮依次切换四种材质。选择在当前标签页内同步，独立的玻璃对照示例保留自己的开关。动效实验室可调节刚度、阻尼和质量，点击「播放」对比当前弹簧与默认预设。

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

## 分端入口与触控

根入口 `@swell/ui` 保留原有组件，并导出下列桌面工作台原语。各入口共用 `@swell/ui/styles.css`，宿主只需加载一次。

- `@swell/ui/desktop` 提供命令面板、分栏、目录树、工具栏、滚动区，以及已有的菜单、浮层和 Dock。
- `@swell/ui/admin` 提供表单、组合框、表格、分页、侧栏、标签页与通知。
- `@swell/ui/mobile` 提供底部面板、操作面板、移动导航与通知。

### 桌面工作台

在 `#desktop` 中拖动分割线、切换源码文件，或按 ⌘K / Ctrl+K 搜索文件和命令。窄屏改为上下分栏。磨砂、玻璃和默认材质与全站同步，真实折射用于按钮，浮层和工具栏沿用玻璃。

```tsx
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandItem,
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
  ScrollArea,
  Tree,
} from "@swell/ui/desktop";

<CommandDialog surface="glass">
  <CommandInput />
  <CommandList>
    <CommandEmpty>没有结果</CommandEmpty>
    <CommandItem value="open" keywords={["文件"]} onSelect={openFile}>
      打开
    </CommandItem>
  </CommandList>
</CommandDialog>;

<ResizablePanelGroup direction="horizontal" style={{ height: 400 }}>
  <ResizablePanel defaultSize={30} minSize={15} maxSize={50}>
    <Tree
      aria-label="目录"
      items={files}
      defaultExpanded={["src"]}
      onValueChange={openFile}
    />
  </ResizablePanel>
  <ResizableHandle aria-label="目录宽度" />
  <ResizablePanel>
    <ScrollArea orientation="both" style={{ height: "100%" }}>
      {content}
    </ScrollArea>
  </ResizablePanel>
</ResizablePanelGroup>;
```

- 内嵌面板用 `Command` 包裹输入框和列表。搜索匹配文本、`value` 及 `keywords`，上下键切换，Enter 执行。弹窗内执行后自动关闭。可通过 `open` / `onOpenChange` 控制弹窗，`shortcut={false}` 关闭全局快捷键。
- 面板和分割线交替作为组的直接子元素。尺寸按百分比计算，各栏约束须允许合计 100%。方向键每次调节 1 个百分点。
- `TreeItem` 是数据类型，包含唯一的 `id`、`label` 及可选的 `icon`、`children`。通过 `expanded` / `onExpandedChange` 和 `value` / `onValueChange` 分别控制展开和单选。左右键展开、进入或返回，上下键移动，Enter 或空格选中。
- `Toolbar` 内可用 `ToolbarGroup` 和 `ToolbarSeparator` 分组。左右键跳过禁用按钮，`ToolbarButton active` 标记激活态。滚动区默认纵向，可指定 `horizontal` 或 `both`，`viewportRef` 仍指向实际视口。

### 移动端

```tsx
import { ActionSheet, BottomSheet, MobileTabBar } from "@swell/ui/mobile";

<BottomSheet
  title="详情"
  trigger={<button>查看</button>}
  snapPoints={[0.45, 0.85]}
>
  上下拖动把手，或按方向键切换高度。
</BottomSheet>;

<ActionSheet
  title="更多操作"
  trigger={<button>操作</button>}
  groups={[{ items: [{ label: "收藏", onSelect: save }] }]}
/>;

<MobileTabBar
  value={tab}
  onValueChange={setTab}
  items={[{ value: "inbox", label: "消息", icon: <Inbox />, badge: 2 }]}
/>;
```

两个面板都支持 `open`、`defaultOpen`、`onOpenChange`、`disableExitAnimation` 和 `container`。BottomSheet 从最低档打开。慢拖至最低档下方超过 `dismissThreshold`（默认 80 px）时关闭。快划超过 24 px 且松手速度超过 450 px/s 时，以按下时的档位为准向上或向下切一档，即使划过多个档位也只切一档。只有从最低档向下快划才会关闭。在最高档继续上拉时会有阻尼，松手后回弹。面板与导航支持 `surface`，导航的位置由宿主布局决定。需要主动减弱动效时使用 `<SwellMotionProvider reducedMotion="always">`，默认跟随系统。

粗指针设备默认使用 44 px 触控热区。全屏 WebView 请在 viewport 中配置 `viewport-fit=cover`，并按需覆盖 `--swell-safe-top`、`--swell-safe-right`、`--swell-safe-bottom`、`--swell-safe-left`。通知横滑达到 60 px 即关闭，快划超过 20 px 且松手速度超过 500 px/s 也可关闭。

## 笔记界面与保活路由

`DialogContent`、`DrawerContent`、`SelectContent`、`DropdownMenuContent`、`ContextMenuContent`、`PopoverContent`、`AlertDialogContent` 和 `TooltipContent` 支持 `surface="default" | "frosted" | "glass"`。默认沿用实色，磨砂底色更厚，玻璃保留更多背景色。菜单的子菜单可单独指定材质。系统要求降低透明度时使用实色底。

路由保活时，用同一次渲染关闭浮层并设置 `disableExitAnimation`。正常关闭保留动效，路由失活会立即卸载浮层和遮罩，也能打断已经开始的退场。上述八种浮层都支持此选项。失活时默认阻止旧浮层延迟恢复焦点。若显式提供 `onCloseAutoFocus`，由宿主调用 `event.preventDefault()` 阻止自动恢复。宿主仍负责更新 `open`。Popover、DropdownMenu、ContextMenu 和 Tooltip 根据实际弹出方向展开。在减弱动效或设置 `disableExitAnimation` 时，这四种浮层也会跳过入场位移和缩放。

```tsx
<Popover open={active && open} onOpenChange={setOpen}>
  <PopoverTrigger asChild>
    <Button size="xs">查看笔记</Button>
  </PopoverTrigger>
  <PopoverContent
    aria-label="笔记"
    surface="glass"
    disableExitAnimation={!active}
  >
    <ScrollArea style={{ height: 240 }} viewportRef={viewportRef}>
      {notes}
    </ScrollArea>
    <PopoverClose>关闭</PopoverClose>
  </PopoverContent>
</Popover>
```

- `ScrollArea` 需要可确定的高度。根节点使用 `ref`，虚拟列表、阅读位置和 `onScroll` 对应可滚动的 `viewportRef`。
- `AlertDialogContent` 自带 Portal 和遮罩。自定义时在 `AlertDialogPortal` 内并列放置 `AlertDialogOverlay` 和 `AlertDialogContent`。提供标题、描述和 `AlertDialogCancel`，打开时默认聚焦取消操作。
- `Textarea` 的 `ref` 指向原生文本域，`error` 控制错误态。使用 `RadioGroup` 和 `RadioGroupItem` 组合单选，`Badge` 展示状态，`Separator` 支持水平或垂直方向。
- `Button`、`Input`、`SelectTrigger` 均支持 `size="xs"` 和 `data-size`。扁平 `Select options={...}` 直接透传 `size`、`surface` 和 `disableExitAnimation`。按钮优先采用显式的 `aria-busy`，`loading` 仍会禁用点击。

| 根节点               | 内部插槽                                                                          |
| -------------------- | --------------------------------------------------------------------------------- |
| `.sw-button`         | `.sw-button-content`、`.sw-start-icon`、`.sw-button-label`、`.sw-button-feedback` |
| `.sw-input`          | `.sw-input-prefix`、`.sw-input-field`、`.sw-input-clear`、`.sw-input-suffix`      |
| `.sw-select-trigger` | `.sw-select-value`、`.sw-select-icon`                                             |

## 按钮材质

打开 Playground 的 `/#button-materials`，切换顶部四种材质可同步预览 12 个样例和下方的按钮场景。点样例查看并复制写法。保存、收藏和对齐方式会保留自身状态，其余示例只演示交互，不执行实际业务操作。旧入口 `/#glass-button` 保持独立的同帧对照。

`Button`、`ShimmerButton`、`RippleButton`、`CopyButton` 和 `ButtonGroup` 都支持 `material?: ButtonMaterial`。用 `variant` 选择样式，`size` 控制尺寸，材质只决定表面效果。

| material  | 效果                                                               |
| --------- | ------------------------------------------------------------------ |
| `default` | 使用原有按钮配色和投影，不加背景滤镜                               |
| `frosted` | 磨砂，强化模糊并提高底色不透明度                                   |
| `glass`   | 透明玻璃，轻微柔化背景，按下时触点亮起                             |
| `liquid`  | 真实位移背景像素，保留文字、图标和触点反馈，不支持时回退到 `glass` |

```tsx
import {
  Button,
  ButtonGroup,
  CopyButton,
  RippleButton,
  type ButtonMaterial,
} from "@swell/ui";

export function Actions({ material }: { material: ButtonMaterial }) {
  return (
    <>
      <Button variant="raised" material={material}>
        保存
      </Button>
      <RippleButton variant="cta" material={material}>
        下一步
      </RippleButton>
      <ButtonGroup material={material} aria-label="文档操作">
        <Button variant="clean">预览</Button>
        <CopyButton text="文档标题" aria-label="复制标题" />
      </ButtonGroup>
    </>
  );
}
```

非默认的 `ButtonGroup` 材质优先，外层共用一次滤镜，内部按钮各自处理点击、键盘、选中和禁用。组上省略材质或传 `default` 时由每个按钮决定。单个按钮显式传入的 `material` 优先于旧写法。省略时仅 `variant="glass"` 默认为透明玻璃，加 `refraction` 等价于 `material="liquid"`。其他样式省略材质时保持原有表现。

## 场景按钮

Playground 选择「按钮与微交互」，在「Button」右上角切换样式，也可以直接操作以下场景。

- **Liquid Glass Button**。打开 Playground 的 `/#glass-button`，在同一帧切换「原版」与「真实折射」，观察斜线穿过胶囊边缘的位置。按住查看触点高光，松手播放或暂停光波，点圆形图标切换封面。减少动态效果时只保留静态按压反馈。
  - `<Button variant="glass">播放</Button>` 默认只柔化背景，用高光和阴影模拟弧边。圆形图标按钮传 `size="icon"` 和 `aria-label`，容器的 `data-theme` 应匹配背景明暗。
  - `<Button variant="glass" refraction>播放</Button>` 用 SVG `feDisplacementMap` 对按钮背后的实时像素重新采样，文字与图标不参与位移。无需提供背景图片，效果受 CSS 背景滤镜的采样范围限制。按元素尺寸和左上圆角生成统一圆角矩形、胶囊或圆形位移图，不支持任意路径或不对称圆角。
  - 对比示例默认请求折射。目前保守限定支持 SVG 背景滤镜的 Chromium 环境，需允许加载本地 `data:` 图片。其他内核、位移图加载失败或按钮面积超过 262144 平方 CSS 像素时回退到原版，无法使用背景滤镜时加深底色。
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
