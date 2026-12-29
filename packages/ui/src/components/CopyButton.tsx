import { Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button, type ButtonProps } from "./Button";

export type CopyButtonProps = Omit<
  ButtonProps,
  "loading" | "success" | "children" | "onClick"
> & {
  text: string;
  resetDelayMs?: number;
  onCopied?: (text: string) => void;
  onCopyError?: (error: unknown) => void;
};

export function CopyButton({
  text,
  resetDelayMs = 1600,
  onCopied,
  onCopyError,
  "aria-label": label = "复制",
  ...props
}: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "pending" | "copied" | "error">(
    "idle",
  );
  const pending = useRef(false);
  useEffect(() => {
    if (status !== "copied" && status !== "error") return;
    const timer = setTimeout(() => setStatus("idle"), resetDelayMs);
    return () => clearTimeout(timer);
  }, [status, resetDelayMs]);

  async function copy() {
    if (pending.current) return;
    pending.current = true;
    setStatus("pending");
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      // WebView 或非安全上下文可能禁止剪贴板，只有写入成功才显示勾选。
      setStatus("error");
      onCopyError?.(error);
      return;
    } finally {
      pending.current = false;
    }
    setStatus("copied");
    onCopied?.(text);
  }

  return (
    <Button
      size="icon"
      variant="ghost"
      {...props}
      aria-label={
        status === "copied"
          ? "已复制"
          : status === "error"
            ? "复制失败，点击重试"
            : label
      }
      title={status === "error" ? "复制失败，点击重试" : props.title}
      loading={status === "pending"}
      success={status === "copied"}
      onClick={copy}
    >
      <Copy aria-hidden="true" />
    </Button>
  );
}
