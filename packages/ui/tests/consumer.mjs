import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const host = mkdtempSync(join(tmpdir(), "swell-ui-consumer-"));
const modules = join(host, "node_modules");
const ui = join(modules, "@swell/ui");

try {
  execFileSync("pnpm", ["pack", "--pack-destination", host]);
  const archive = readdirSync(host).find((name) => name.endsWith(".tgz"));
  assert.ok(archive, "pnpm pack 未生成压缩包");
  mkdirSync(ui, { recursive: true });
  execFileSync("tar", [
    "-xzf",
    join(host, archive),
    "--strip-components=1",
    "-C",
    ui,
  ]);

  // 仅复用锁文件对应的依赖。@swell/ui 必须来自压缩包，不能回退到工作区源码。
  const pkg = JSON.parse(readFileSync(join(ui, "package.json"), "utf8"));
  for (const dependency of [
    ...Object.keys(pkg.dependencies),
    ...Object.keys(pkg.peerDependencies),
    "@types/react",
    "@types/react-dom",
  ]) {
    const link = join(modules, dependency);
    mkdirSync(dirname(link), { recursive: true });
    symlinkSync(resolve("node_modules", dependency), link, "junction");
  }

  writeFileSync(
    join(host, "package.json"),
    JSON.stringify({ private: true, type: "module" }),
  );
  const imports = `import {
    Tree as RootTree, Command as RootCommand, Toolbar as RootToolbar, ResizablePanelGroup as RootPanelGroup,
    DataTable as RootTable, Tabs as RootTabs, Sidebar as RootSidebar,
    AlertDialog, AlertDialogTrigger, AlertDialogPortal, AlertDialogOverlay, AlertDialogContent,
    AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel,
    Popover, PopoverAnchor, PopoverTrigger, PopoverContent, PopoverClose,
    ScrollArea, Textarea, RadioGroup, RadioGroupItem, Badge, Separator,
    Checkbox, Label, Dialog, DialogContent, DialogTitle, DialogFooter,
    Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectLabel, SelectSeparator, SelectItem,
    DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuGroup,
    DropdownMenuSeparator, DropdownMenuItem, DropdownMenuPortal, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent,
    ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuLabel, ContextMenuGroup,
    ContextMenuSeparator, ContextMenuItem, ContextMenuPortal, ContextMenuSub, ContextMenuSubTrigger, ContextMenuSubContent,
    Input, ToastProvider, Toaster, useToast, Drawer, DrawerTrigger, DrawerContent, DrawerHeader, DrawerTitle,
    DrawerDescription, DrawerFooter, DrawerClose, Progress, TooltipProvider, Tooltip, TooltipTrigger, TooltipContent,
    BlurText, ShinyText, RippleButton, AnimatedTabs, BorderBeam, Button, ButtonGroup, Card, ClickSpark, CopyButton, Magnetic,
    FloatingDock, DynamicIsland, TiltCard3D, TiltCard3DItem, AnimatedBeam, TracingBeam, BackgroundBeams, MeshGradient,
    MorphingDialog, MorphingDialogTrigger, MorphingDialogContainer, MorphingDialogContent, MorphingDialogTitle,
    MorphingDialogDescription, MorphingDialogClose, TextScramble, LayoutTextFlip,
    NumberCounter, ShimmerButton, SpotlightCard, SwellMotionProvider, Switch, press, spring
  } from "@swell/ui";
  import { BottomSheet, ActionSheet, MobileTabBar, useToast as mobileToast } from "@swell/ui/mobile";
  import {
    MeshGradient as DesktopMeshGradient, Command, CommandDialog, CommandInput, CommandList, CommandItem, CommandGroup, CommandEmpty, CommandSeparator, CommandShortcut,
    ResizablePanelGroup, ResizablePanel, ResizableHandle, Tree, Toolbar, ToolbarGroup, ToolbarButton, ToolbarSeparator,
    ScrollArea as DesktopScrollArea, Menu, ContextMenu as DesktopMenu, FloatingDock as DesktopDock, ButtonGroup as DesktopGroup } from "@swell/ui/desktop";
  import {
    Alert, AlertDescription, AlertTitle, Breadcrumb, BreadcrumbList, BreadcrumbLink, BreadcrumbPage, BreadcrumbItem, BreadcrumbSeparator,
    Form, Field, FieldLabel, FieldDescription, FieldError, Combobox, DataTable, Pagination, Skeleton,
    SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarGroup, SidebarItem, SidebarTrigger,
    Tabs, TabsList, TabsTrigger, TabsContent, Textarea as AdminTextarea, Select as AdminSelect, ToastProvider as AdminToastProvider } from "@swell/ui/admin";`;
  execFileSync(process.execPath, ["--input-type=module", "--eval", imports], {
    cwd: host,
    stdio: "inherit",
  });
  console.log("Node ESM 导入通过");
  writeFileSync(
    join(host, "app.tsx"),
    `
    import "@swell/ui/styles.css";
    import { createRef, type ComponentProps } from "react";
    ${imports}
    import type { ButtonMaterial, ButtonProps, MeshGradientProps } from "@swell/ui";
    import type { FloatingDockProps, FloatingDockItem, DynamicIslandProps, DynamicIslandState,
      MorphingDialogProps, MorphingDialogTriggerProps, MorphingDialogContainerProps, MorphingDialogContentProps,
      MorphingDialogTitleProps, MorphingDialogDescriptionProps, MorphingDialogCloseProps, TiltCard3DProps,
      TiltCard3DItemProps, AnimatedBeamProps, TracingBeamProps, BackgroundBeamsProps, TextScrambleProps, LayoutTextFlipProps
    } from "@swell/ui";
    import type { TreeItem, CommandItemProps, ResizablePanelProps, ToolbarButtonProps, ScrollAreaProps } from "@swell/ui/desktop";
    const mesh: MeshGradientProps = { variant: "custom", colors: ["#eff", "#346"] as const, interactive: true, speed: 1.5, blur: 18 };
    // @ts-expect-error 调色板仅支持预设与 custom
    const invalidMesh: MeshGradientProps = {variant: "forest"};
    const files: TreeItem[] = [{id:"src",label:"源码",icon:<svg/>,children:[{id:"app",label:"应用"}]}];
    // @ts-expect-error 不支持其他滚动方向
    const badScroll: ScrollAreaProps = {orientation:"diagonal"};
    import type { BottomSheetProps, ActionSheetGroup, MobileTabBarItem } from "@swell/ui/mobile";
    import type { ComboboxProps, DataTableColumn, DataTableSort } from "@swell/ui/admin";
    const columns: DataTableColumn<{id: number; title: string}>[] = [{key:"title",title:"标题",cell: row=>row.title, sortable:true}];
    const sort: DataTableSort = {key:"title",direction:"asc"};
    // @ts-expect-error 多选只能接收数组
    const invalidCombo: ComboboxProps = {options:[], multiple:true, value:"one"};
    const sheet: BottomSheetProps = { title: "详情", snapPoints: [0.45, 0.85], onOpenChange: open => !open };
    const groups: ActionSheetGroup[] = [{items:[{label:"删除",destructive:true, onSelect: () => {}}]}];
    const tabs: MobileTabBarItem[] = [{value:"notes",label:"笔记",icon:<svg/>,badge:3}];
    const beamRoot = createRef<HTMLDivElement>();
    const items: FloatingDockItem[] = [{ label: "打开", icon: <svg />, onClick: () => {} }];
    const states: DynamicIslandState<"idle" | "play">[] = [{ value: "idle", content: "待机", size: "sm" }];
    // @ts-expect-error 不支持未知的材质
    const invalidDock: FloatingDockProps = {items, surface: "mirror"};
    const anchorRef = createRef<HTMLAnchorElement>();
    const slotted: ButtonProps = {
      asChild: true,
      ref: anchorRef,
      onClick: event => event.currentTarget.focus(),
      onContextMenu: event => event.currentTarget.dataset.menu,
    };
    const inferred: ComponentProps<typeof Button> = {
      material: "liquid",
      startIcon: <svg />,
      asChild: true,
      ref: anchorRef,
      onClick: event => event.currentTarget.focus(),
      onPointerDown: event => event.currentTarget.setPointerCapture(event.pointerId),
    };
    const native: ComponentProps<typeof Button> = {
      onClick: event => event.currentTarget.disabled,
    };
    const anchor: ButtonProps<HTMLAnchorElement> = {
      asChild: true,
      ref: anchorRef,
      onClick: event => event.currentTarget.href,
      onPointerDown: event => event.currentTarget.hostname,
      onKeyDown: event => event.currentTarget.hash,
    };

    const material: ButtonMaterial = "liquid";
    // @ts-expect-error 未定义的材质应当在消费侧被拒绝
    const invalid = <Button material="mirror" />;
    function Notify() {
      const {toast, dismiss} = useToast();
      return <Button onClick={() => {
        const id = toast({message: "提交成功", variant: "success", duration: 2500});
        dismiss(id);
      }}>通知</Button>;
    }
    export const app = (
      <SwellMotionProvider>
        <BottomSheet {...sheet} surface="glass">内容</BottomSheet>
        <ActionSheet title="操作" groups={groups} />
        <MobileTabBar items={tabs} value="notes" onValueChange={value=>value.toUpperCase()} />
        <Command surface="glass"><CommandInput onValueChange={value=>value.trim()}/><CommandList>
          <CommandGroup heading="文件"><CommandItem value="new" keywords={["add"]} onSelect={id=>id.toUpperCase()}>新建<CommandShortcut>⌘N</CommandShortcut></CommandItem></CommandGroup>
          <CommandSeparator/><CommandEmpty>没有结果</CommandEmpty></CommandList></Command>
        <CommandDialog surface="frosted" shortcut={false} onOpenChange={open=>!open}><CommandInput/></CommandDialog>
        <ResizablePanelGroup direction="horizontal">
          <ResizablePanel defaultSize={30} minSize={20} maxSize={45}><Tree items={files} onValueChange={id=>id.trim()} onExpandedChange={ids=>ids.map(String)}/></ResizablePanel>
          <ResizableHandle aria-label="调节宽度"/><ResizablePanel>
            <Toolbar surface="glass"><ToolbarGroup><ToolbarButton active>编辑</ToolbarButton></ToolbarGroup><ToolbarSeparator/><ToolbarButton disabled>保存</ToolbarButton></Toolbar>
            <DesktopScrollArea orientation="both" viewportRef={createRef<HTMLDivElement>()}/>
          </ResizablePanel>
        </ResizablePanelGroup>
        <DesktopGroup aria-label="桌面操作"><Menu/><DesktopMenu/><DesktopDock items={items}/></DesktopGroup>
        <SidebarProvider>
          <Sidebar><SidebarHeader>管理</SidebarHeader><SidebarContent><SidebarGroup>
            <SidebarItem active icon={<svg/>}>首页</SidebarItem>
          </SidebarGroup></SidebarContent><SidebarFooter/></Sidebar><SidebarTrigger/>
          <Breadcrumb><BreadcrumbList><BreadcrumbItem><BreadcrumbLink href="/">首页</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator/><BreadcrumbItem><BreadcrumbPage>详情</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb>
          <Alert variant="success" closable><AlertTitle>完成</AlertTitle><AlertDescription>详情</AlertDescription></Alert>
          <Form onSubmit={event=>event.preventDefault()}><Field><FieldLabel>名称</FieldLabel>
            <Combobox options={[]} surface="glass" onValueChange={value=>value.toUpperCase()}/>
            <FieldDescription>请填写</FieldDescription><FieldError>必填</FieldError>
          </Field><Combobox multiple options={[]} onValueChange={values=>values.map(value=>value.toUpperCase())}/></Form>
          <DataTable data={[{id:1,title:"名称"}]} rowKey={row=>row.id} columns={columns} defaultSort={sort} selectable
            onSortChange={next=>next.direction.toUpperCase()} onSelectedKeysChange={keys=>keys.map(String)}/>
          <Pagination page={1} total={100} pageSize={10} onPageChange={page=>page.toFixed()}/>
          <Tabs defaultValue="detail"><TabsList><TabsTrigger value="detail">详情</TabsTrigger></TabsList>
            <TabsContent value="detail"><Skeleton variant="circle"/></TabsContent></Tabs>
        </SidebarProvider>
        <AdminToastProvider><AdminTextarea/><AdminSelect options={[]}/></AdminToastProvider>
        <Card layout="position" transition={{ duration: 0.1, ease: "easeOut" }}
          onTap={(event, info) => { event.preventDefault(); info.point.x.toFixed(); }}>
          <Button layout transition={{ ease: [0.22, 1, 0.36, 1] as const }}>预览</Button>
        </Card>
        <Card variant="interactive" transition={spring}>
          <Button {...press} variant="primary" ref={createRef<HTMLButtonElement>()}
            onClick={event => event.currentTarget.focus()}>保存</Button>
          <ShimmerButton ref={createRef<HTMLButtonElement>()} size="sm" onClick={event => event.currentTarget.focus()}>流光</ShimmerButton>
          <Switch aria-label="启用同步" defaultChecked />
          <ButtonGroup aria-label="快捷操作">
            <Button variant="clean" aria-pressed={false}>置顶</Button>
            <CopyButton variant="clean" text="示例" />
          </ButtonGroup>
          <Button variant="raised" startIcon={<svg />} loading>上传</Button>
          <Button variant="cta">继续</Button>
          <Button variant="floating" size="icon" aria-label="新建" />
          <Button variant="glass" refraction onPointerDown={event => event.currentTarget.focus()}>播放</Button>
          <Button material="default" variant="ghost">默认</Button>
          <ShimmerButton material="frosted">生成</ShimmerButton>
          <RippleButton variant="cta" material="glass">下一步</RippleButton>
          <ButtonGroup material={material} aria-label="素材">
            <Button material={material} variant="raised">保存</Button>
            <CopyButton material={material} text="示例" />
          </ButtonGroup>
        </Card>
        <SpotlightCard radius={180} color="#89abff" ref={createRef<HTMLDivElement>()}>
          <BorderBeam duration={6} size={100} />
          <Magnetic strength={0.2}>
            <ClickSpark radius={52}><Button variant="shimmer">确认</Button></ClickSpark>
          </Magnetic>
        </SpotlightCard>
        <Card variant="glass">
          <NumberCounter value={1234} locales="zh-CN" format={{ style: "currency", currency: "CNY" }} />
          <NumberCounter reducedMotion value={0.3} format={{style:"percent"}} />
          <AnimatedTabs aria-label="视图" items={[{value:"one",label:"一"}]} value="one"
            onValueChange={value => value.toUpperCase()} />
        </Card>
        <ScrollArea viewportRef={createRef<HTMLDivElement>()} onScroll={event=>event.currentTarget.scrollTop}>
          <Textarea ref={createRef<HTMLTextAreaElement>()} size="xs" error onChange={event=>event.currentTarget.value} />
          <Separator orientation="vertical" />
          <RadioGroup onValueChange={value=>value.toUpperCase()}><RadioGroupItem value="one" /></RadioGroup>
          <Badge variant="glass" size="sm">归档</Badge>
        </ScrollArea>
        <Popover>
          <PopoverAnchor />
          <PopoverTrigger asChild><Button size="xs" aria-busy={false}>详情</Button></PopoverTrigger>
          <PopoverContent surface="glass" disableExitAnimation ref={createRef<HTMLDivElement>()}>
            <PopoverClose>关闭</PopoverClose>
          </PopoverContent>
        </Popover>
        <AlertDialog>
          <AlertDialogTrigger>删除</AlertDialogTrigger>
          <AlertDialogPortal>
            <AlertDialogOverlay />
            <AlertDialogContent surface="frosted" disableExitAnimation>
              <AlertDialogHeader><AlertDialogTitle>确定？</AlertDialogTitle><AlertDialogDescription>删除</AlertDialogDescription></AlertDialogHeader>
              <AlertDialogFooter><AlertDialogCancel>取消</AlertDialogCancel><AlertDialogAction>确定</AlertDialogAction></AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialogPortal>
        </AlertDialog>
        <Input size="xs" />
        <Input ref={createRef<HTMLInputElement>()} prefix={<span>@</span>} suffix="元" size="lg" error clearable
          onChange={event => event.currentTarget.value.toUpperCase()} />
        <Select aria-label="预设" ref={createRef<HTMLButtonElement>()} options={[{value:"spring",label:"弹簧"}]} onValueChange={value => value.toUpperCase()} />
        <Button {...slotted}><a href="#demo">插槽</a></Button>
        <Button {...inferred}><a href="#demo">提取插槽属性</a></Button>
        <Button {...native}>提取原生属性</Button>
        <Button asChild onClick={event => event.currentTarget.focus()} onPointerDown={event => event.pointerId}>
          <a href="#demo">直接推导</a>
        </Button>
        <Button {...anchor}><a href="#demo">指定元素</a></Button>
        <Button asChild size="xs" variant="link" ref={anchorRef} onClick={event => event.currentTarget.href}>
          <a href="#demo" ref={anchorRef} onClick={event => event.currentTarget.href}>链接</a>
        </Button>
        <Button onClick={event => event.currentTarget.disabled}>普通按钮</Button>
        <Button size="icon-xs" variant="default" />
        <Button size="icon-sm" variant="destructive" />
        <Button size="icon-lg" />
        <Checkbox ref={createRef<HTMLButtonElement>()} id="all" checked="indeterminate" onCheckedChange={value => value === "indeterminate"} />
        <Label ref={createRef<HTMLLabelElement>()} htmlFor="all">全选</Label>
        <Select defaultValue="light" onValueChange={value => value.toUpperCase()}>
          <SelectTrigger size="xs" ref={createRef<HTMLButtonElement>()}><SelectValue placeholder="主题" /></SelectTrigger>
          <SelectContent disableExitAnimation surface="glass" onCloseAutoFocus={event => event.preventDefault()}>
            <SelectGroup><SelectLabel>主题</SelectLabel><SelectSeparator /><SelectItem value="light">明亮</SelectItem></SelectGroup>
          </SelectContent>
        </Select>
        <Dialog><DialogContent disableExitAnimation surface="glass" showCloseButton><DialogTitle>设置</DialogTitle><DialogFooter showCloseButton /></DialogContent></Dialog>
        <DropdownMenu onOpenChange={open => !open}>
          <DropdownMenuTrigger asChild><Button>更多</Button></DropdownMenuTrigger>
          <DropdownMenuPortal>
            <DropdownMenuContent disableExitAnimation surface="frosted" ref={createRef<HTMLDivElement>()}>
              <DropdownMenuGroup><DropdownMenuLabel>操作</DropdownMenuLabel>
                <DropdownMenuItem inset variant="destructive" onSelect={event => event.preventDefault()}>删除</DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuSub><DropdownMenuSubTrigger>移动</DropdownMenuSubTrigger><DropdownMenuSubContent><DropdownMenuItem>归档</DropdownMenuItem></DropdownMenuSubContent></DropdownMenuSub>
            </DropdownMenuContent>
          </DropdownMenuPortal>
        </DropdownMenu>
        <ContextMenu onOpenChange={open => !open}>
          <ContextMenuTrigger asChild><Button>更多</Button></ContextMenuTrigger>
          <ContextMenuPortal>
            <ContextMenuContent disableExitAnimation surface="glass" ref={createRef<HTMLDivElement>()}>
              <ContextMenuGroup><ContextMenuLabel>操作</ContextMenuLabel>
                <ContextMenuItem inset variant="destructive" onSelect={event => event.preventDefault()}>删除</ContextMenuItem>
              </ContextMenuGroup>
              <ContextMenuSeparator />
              <ContextMenuSub><ContextMenuSubTrigger>移动</ContextMenuSubTrigger><ContextMenuSubContent><ContextMenuItem>归档</ContextMenuItem></ContextMenuSubContent></ContextMenuSub>
            </ContextMenuContent>
          </ContextMenuPortal>
        </ContextMenu>
        <ToastProvider><Notify /><Toaster /></ToastProvider>
        <Drawer>
          <DrawerTrigger>打开</DrawerTrigger>
          <DrawerContent disableExitAnimation surface="glass" side="bottom">
            <DrawerHeader><DrawerTitle>设置</DrawerTitle><DrawerDescription>预览</DrawerDescription></DrawerHeader>
            <DrawerFooter><DrawerClose>关闭</DrawerClose></DrawerFooter>
          </DrawerContent>
        </Drawer>
        <Progress value={25} shimmer />
        <Progress indeterminate />
        <TooltipProvider><Tooltip><TooltipTrigger>悬停</TooltipTrigger><TooltipContent surface="glass" disableExitAnimation side="right" showArrow className="swell:z-[70]">说明</TooltipContent></Tooltip></TooltipProvider>
        <FloatingDock items={items} surface="glass" />
        <DynamicIsland states={states} defaultState="idle" onStateChange={state => state.toUpperCase()} />
        <DynamicIsland expandedContent="详情" onExpandedChange={value => !value}>摘要</DynamicIsland>
        <MorphingDialog>
          <MorphingDialogTrigger ref={createRef<HTMLButtonElement>()} onClick={event => event.currentTarget.focus()}>详情</MorphingDialogTrigger>
          <MorphingDialogContainer container={document.body}>
            <MorphingDialogContent surface="frosted" ref={beamRoot} onCloseAutoFocus={event => event.preventDefault()}>
              <MorphingDialogTitle>标题</MorphingDialogTitle>
              <MorphingDialogDescription>描述</MorphingDialogDescription>
              <MorphingDialogClose>关闭</MorphingDialogClose>
            </MorphingDialogContent>
          </MorphingDialogContainer>
        </MorphingDialog>
        <TiltCard3D surface="glass"><TiltCard3DItem translateZ={42}>分层</TiltCard3DItem></TiltCard3D>
        <MeshGradient {...mesh} ref={beamRoot} onPointerMove={event => event.currentTarget.focus()}>
          <DesktopMeshGradient variant="cream" aria-label="奶油色" />
        </MeshGradient>
        <TracingBeam><BackgroundBeams /><AnimatedBeam containerRef={beamRoot} fromRef={anchorRef} toRef={createRef<HTMLSpanElement>()} direction="both" /></TracingBeam>
        <TextScramble replayKey={2}>Swell</TextScramble><LayoutTextFlip words={["A","B"] as const} />
        <BlurText by="word">Swell UI</BlurText>
        <ShinyText duration={3}>高光</ShinyText>
        <RippleButton {...press} loading={false} success variant="secondary" ref={createRef<HTMLButtonElement>()} onClick={event => event.currentTarget.focus()}>波纹</RippleButton>
      </SwellMotionProvider>
    );
  `,
  );
  for (const [moduleResolution, module] of [
    ["NodeNext", "NodeNext"],
    ["Bundler", "ESNext"],
  ]) {
    const project = join(host, "tsconfig.json");
    writeFileSync(
      project,
      JSON.stringify({
        compilerOptions: {
          moduleResolution,
          module,
          target: "ES2022",
          jsx: "react-jsx",
          strict: true,
          skipLibCheck: false,
          noUncheckedSideEffectImports: true,
          types: ["react", "react-dom"],
        },
        files: ["app.tsx"],
      }),
    );
    execFileSync("pnpm", ["exec", "tsc", "--noEmit", "--project", project], {
      stdio: "inherit",
    });
    console.log(moduleResolution + " 严格消费检查通过");
  }

  for (const file of readdirSync(join(ui, "dist"), { recursive: true })) {
    if (file.endsWith(".d.ts"))
      assert.doesNotMatch(
        readFileSync(join(ui, "dist", file), "utf8"),
        /HTMLMotionProps/,
        file,
      );
  }
  const css = readFileSync(
    join(ui, pkg.exports["./styles.css"].default),
    "utf8",
  );
  assert.doesNotMatch(
    css,
    /\.(?:container|visible|outline|transition|fixed|relative|block|flex)(?![\w-])/,
    "包内含未隔离的全局工具类",
  );
  assert.ok(css.includes(".swell\\:inline-flex"), "包内缺少带前缀的组件样式");
  // 匹配完整选择器，避免仅生成 glass 的 /65 规则也能通过。
  assert.match(
    css,
    /\.swell\\:bg-sw-surface(?=\s*[,\{])[^{]*\{[^}]*background-color:\s*var\(--sw-surface\)/,
    "包内缺少默认 Card 的主题底色规则",
  );
  for (const selector of [
    ".swell\\:z-\\[70\\]",
    ".sw-layer[data-surface]",
    ".swell\\:backdrop-blur-xl",
    ".swell\\:backdrop-saturate-180",
    ".sw-button-group",
    ".sw-glass-button",
    ".sw-material",
    ".sw-segment",
    "--sw-lens",
    ".sw-cta-arrow",
    ".sw-inline-feedback",
    ".sw-shiny-text",
    ".sw-mesh-layer",
    "sw-mesh-flow",
    ".sw-countdown",
    "--swell-touch-target",
    "--swell-safe-bottom",
    ".sw-dock-scroll",
    ".sw-progress-shine",
    ".sw-pending",
    ".sw-spotlight",
    ".sw-shimmer",
    ".sw-beam",
    ".sw-glass",
    ".swell\\:tabular-nums",
  ]) {
    assert.ok(css.includes(selector), "包内缺少 " + selector);
  }
  console.log("独立 CSS 检查通过");
} finally {
  rmSync(host, { recursive: true, force: true });
}
