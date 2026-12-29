import { createRoot } from "react-dom/client";
import { useState } from "react";
import {
  Button,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SwellMotionProvider,
} from "@swell/ui";
import "@swell/ui/styles.css";

const options = [
  { value: "a", label: "浅色" },
  { value: "b", label: "深色" },
];
function Activation() {
  const [events, setEvents] = useState<string[]>([]);
  const log = (event: string) => setEvents((prev) => [...prev, event]);
  const menu = (open: boolean) => log(open ? "open" : "close");
  const select = { defaultValue: "a", onOpenChange: menu, onValueChange: log };
  return (
    <SwellMotionProvider>
      {["native", "button", "link"].map((id) => (
        <DropdownMenu key={id} onOpenChange={menu}>
          <DropdownMenuTrigger asChild>
            {id === "native" ? (
              <button id={id}>原生</button>
            ) : id === "button" ? (
              <Button id={id}>按钮</Button>
            ) : (
              <Button asChild onTap={() => log("tap")}>
                <a id={id} href="#link">
                  链接
                </a>
              </Button>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>归档</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ))}
      {(["disabled", "loading"] as const).map((id) => (
        <ContextMenu key={id} onOpenChange={menu}>
          <DropdownMenu onOpenChange={menu}>
            <ContextMenuTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button
                  asChild
                  disabled={id === "disabled"}
                  loading={id === "loading"}
                  onTap={() => log("tap")}
                >
                  <a
                    id={id}
                    href="#blocked"
                    tabIndex={0}
                    onClick={() => log("click")}
                  >
                    {id}
                  </a>
                </Button>
              </DropdownMenuTrigger>
            </ContextMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>下拉选项</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <ContextMenuContent>
            <ContextMenuItem>右键选项</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      ))}
      <Button asChild disabled onTap={() => log("tap")}>
        <a id="tap" href="#blocked">
          禁用手势
        </a>
      </Button>
      <Select {...select} id="flat" aria-label="扁平" options={options} />
      <Select {...select}>
        <SelectTrigger id="composed" aria-label="组合">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p>
        事件记录 <output>{events.join(",")}</output>
      </p>
    </SwellMotionProvider>
  );
}
createRoot(document.getElementById("root")!).render(<Activation />);
