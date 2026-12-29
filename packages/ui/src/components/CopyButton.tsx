import { Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "../utils/cn.js";
import { Button, type ButtonProps } from "./Button.js";

export type CopyButtonProps = Omit<
  ButtonProps<HTMLButtonElement>,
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
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (status !== "copied" && status !== "error") return;
    const timer = setTimeout(() => setStatus("idle"), resetDelayMs);
    return () => clearTimeout(timer);
  }, [status, resetDelayMs, attempt]);

  async function copy() {
    if (pending.current) return;
    pending.current = true;
    // 同步失败时 React 会合并 pending 和 error，仍需按新一次点击重置倒计时。
    setAttempt((value) => value + 1);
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
      className={cn("sw-copy", props.className)}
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
