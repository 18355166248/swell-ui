import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowUpToLine,
  Braces,
  ChevronsLeftRight,
  FileCode2,
  Folder,
  Hash,
  Layers,
  Minus,
  Palette,
  Plus,
  Search,
  SquareTerminal,
  SunMoon,
} from "lucide-react";
import {
  Button,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  ScrollArea,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
  Tree,
} from "@swell/ui/desktop";
import { useSite } from "./site/Controls.js";
import { materials } from "./site/routes.js";
import controls from "./site/Controls.tsx?raw";
import routes from "./site/routes.ts?raw";
import wave from "./site/Wave.tsx?raw";
import hero from "./Hero.tsx?raw";
import lab from "./SpringLab.tsx?raw";
import "./DesktopPreview.css";

const files = [
  { name: "Controls.tsx", code: controls, folder: "site" },
  { name: "routes.ts", code: routes, folder: "site" },
  { name: "Wave.tsx", code: wave, folder: "site" },
  { name: "Hero.tsx", code: hero, folder: "src" },
  { name: "SpringLab.tsx", code: lab, folder: "src" },
];
const leaves = (folder: string) =>
  files
    .filter((file) => file.folder === folder)
    .map(({ name }) => ({
      id: name,
      label: name,
      icon: <FileCode2 size={15} />,
    }));
const tree = [
  {
    id: "src",
    label: "src",
    icon: <Folder size={16} />,
    children: [
      {
        id: "site",
        label: "site",
        icon: <Folder size={16} />,
        children: leaves("site"),
      },
      ...leaves("src"),
    ],
  },
];
const narrow = matchMedia("(max-width: 780px)");
function subscribe(update: () => void) {
  narrow.addEventListener("change", update);
  return () => narrow.removeEventListener("change", update);
}

function Source({ code }: { code: string }) {
  const lines = useMemo(
    () =>
      code
        .trimEnd()
        .split("\n")
        .map((line, i) => (
          <span className="desktop-line" key={i}>
            <i aria-hidden>{i + 1}</i>
            {line
              .split(
                /("[^"]*"|\/\/.*|\b(?:const|let|import|from|export|function|return|type|if|else|false|true|as|default)\b)/g,
              )
              .map((token, n) =>
                n % 2 ? (
                  <b
                    key={n}
                    data-token={
                      token.startsWith('"')
                        ? "string"
                        : token.startsWith("//")
                          ? "comment"
                          : "keyword"
                    }
                  >
                    {token}
                  </b>
                ) : (
                  token
                ),
              )}
            {"\n"}
          </span>
        )),
    [code],
  );
  return (
    <pre>
      <code>{lines}</code>
    </pre>
  );
}

export default function DesktopPreview({
  toggleTheme,
}: {
  toggleTheme: () => void;
}) {
  const { material, changeMaterial } = useSite();
  const surface = material === "liquid" ? "glass" : material;
  const stacked = useSyncExternalStore(subscribe, () => narrow.matches);
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState(files[0]);
  const [expanded, setExpanded] = useState(["src", "site"]);
  const [numbers, setNumbers] = useState(true);
  const [size, setSize] = useState(13);
  const viewport = useRef<HTMLDivElement>(null);
  const count = file.code.trimEnd().split("\n").length;
  function show(name: string) {
    const next = files.find((item) => item.name === name);
    if (!next) return;
    setFile(next);
    setExpanded((previous) => [...new Set([...previous, "src", next.folder])]);
    viewport.current?.scrollTo(0, 0);
  }
  const cycle = () =>
    changeMaterial(
      materials[
        (materials.findIndex((m) => m.value === material) + 1) %
          materials.length
      ].value,
    );
  return (
    <section className="desktop-page" aria-label="代码工作台">
      <div className="desktop-heading">
        <h1>
          <SquareTerminal size={21} /> 代码工作台
        </h1>
        <Button
          material={material}
          onClick={() => setOpen(true)}
          aria-label="打开命令面板"
        >
          <Search size={15} />
          命令面板<kbd>⌘ K</kbd>
        </Button>
      </div>
      <ResizablePanelGroup
        key={String(stacked)}
        direction={stacked ? "vertical" : "horizontal"}
        className="desktop-workbench"
      >
        <ResizablePanel
          defaultSize={stacked ? 25 : 22}
          minSize={16}
          maxSize={36}
          className="desktop-side"
        >
          <h2>
            <Folder size={15} /> 项目目录
          </h2>
          <Tree
            items={tree}
            aria-label="项目文件"
            expanded={expanded}
            onExpandedChange={setExpanded}
            value={file.name}
            onValueChange={show}
          />
        </ResizablePanel>
        <ResizableHandle aria-label="调整目录" />
        <ResizablePanel minSize={35} className="desktop-editor">
          <Toolbar aria-label="代码视图" surface={surface}>
            <strong>
              <Braces size={16} />
              {file.name}
            </strong>
            <ToolbarGroup aria-label="字号">
              <ToolbarButton
                aria-label="缩小字号"
                disabled={size === 11}
                onClick={() => setSize(size - 1)}
              >
                <Minus size={15} />
              </ToolbarButton>
              <span>{size}</span>
              <ToolbarButton
                aria-label="放大字号"
                disabled={size === 18}
                onClick={() => setSize(size + 1)}
              >
                <Plus size={15} />
              </ToolbarButton>
            </ToolbarGroup>
            <ToolbarSeparator />
            <ToolbarButton
              aria-label="显示行号"
              active={numbers}
              onClick={() => setNumbers(!numbers)}
            >
              <Hash size={15} />
            </ToolbarButton>
            <ToolbarButton
              aria-label="回到首行"
              onClick={() => viewport.current?.scrollTo(0, 0)}
            >
              <ArrowUpToLine size={15} />
            </ToolbarButton>
          </Toolbar>
          <ScrollArea
            orientation="both"
            viewportRef={viewport}
            type="always"
            data-numbers={numbers}
            style={{ fontSize: size }}
          >
            <Source code={file.code} />
          </ScrollArea>
        </ResizablePanel>
        <ResizableHandle aria-label="调整属性" />
        <ResizablePanel
          defaultSize={stacked ? 22 : 21}
          minSize={16}
          maxSize={32}
          className="desktop-side"
        >
          <h2>
            <ChevronsLeftRight size={16} /> 文件属性
          </h2>
          <dl>
            <dt>语言</dt>
            <dd>TypeScript{file.name.endsWith("x") ? " JSX" : ""}</dd>
            <dt>行数</dt>
            <dd>{count}</dd>
            <dt>编码</dt>
            <dd>UTF-8</dd>
            <dt>位置</dt>
            <dd>
              src/{file.folder === "site" ? "site/" : ""}
              {file.name}
            </dd>
          </dl>
          <Button
            size="sm"
            material={material}
            onClick={cycle}
            aria-label="切换工作台材质"
          >
            <Layers size={14} />
            {materials.find((m) => m.value === material)?.label}
          </Button>
        </ResizablePanel>
      </ResizablePanelGroup>
      <CommandDialog open={open} onOpenChange={setOpen} surface={surface}>
        <CommandInput placeholder="查找文件或切换视图…" />
        <CommandList>
          <CommandEmpty>没有匹配的文件或命令</CommandEmpty>
          <CommandGroup heading="打开文件">
            {files.map((item) => (
              <CommandItem
                key={item.name}
                value={item.name}
                keywords={["文件", item.folder]}
                onSelect={show}
              >
                <FileCode2 size={16} />
                {item.name}
                <CommandShortcut>{item.folder}</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="外观">
            <CommandItem
              value="theme"
              keywords={["深色", "浅色"]}
              onSelect={toggleTheme}
            >
              <SunMoon size={16} />
              切换主题
            </CommandItem>
            <CommandItem value="material" onSelect={cycle}>
              <Palette size={16} />
              切换材质
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </section>
  );
}
