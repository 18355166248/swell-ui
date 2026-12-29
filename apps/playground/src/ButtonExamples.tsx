import { useEffect, useRef, useState } from "react";
import {
  Check,
  FileImage,
  Pencil,
  Pin,
  Shuffle,
  Star,
  Upload,
} from "lucide-react";
import { Button, ButtonGroup, CopyButton, Input } from "@swell/ui";

const files = ["海岛日落.jpg", "山间薄雾.jpg", "海岸公路.jpg"];

export function UploadDemo() {
  const [file, setFile] = useState(0);
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");
  useEffect(() => {
    // 只演示本地状态，不读取和上传用户文件。
    if (status === "idle") return;
    const timer = setTimeout(
      () => setStatus(status === "loading" ? "success" : "idle"),
      status === "loading" ? 2400 : 1600,
    );
    return () => clearTimeout(timer);
  }, [status]);

  return (
    <div className="action-sample">
      <div className="file-sample" aria-live="polite">
        <FileImage size={18} />
        {files[file]}
        <span>
          {status === "loading"
            ? "上传中"
            : status === "success"
              ? "已上传"
              : "待上传"}
        </span>
      </div>
      <div className="sample-actions">
        <Button
          variant="clean"
          disabled={status === "loading"}
          onClick={() => {
            setFile((file + 1) % files.length);
            setStatus("idle");
          }}
        >
          <Shuffle /> 换一张
        </Button>
        <Button
          variant="raised"
          startIcon={<Upload />}
          loading={status === "loading"}
          success={status === "success"}
          onClick={() => setStatus("loading")}
        >
          上传图片
        </Button>
      </div>
    </div>
  );
}

const tips = [
  "按住主按钮，感受下沉",
  "按 Tab 键，查看焦点",
  "切换深浅色，对比质感",
];

export function GuideDemo() {
  const [step, setStep] = useState(0);
  return (
    <div className="action-sample">
      <svg
        aria-hidden="true"
        className="guide-lines"
        viewBox="0 0 420 268"
        preserveAspectRatio="none"
      >
        {Array.from({ length: 26 }, (_, i) => (
          <path
            key={i}
            d={`M-10 ${175 + i * 4} C 135 ${310 - i * 4}, 302 ${320 + i * 4}, 440 ${48 + i * 7}`}
          />
        ))}
      </svg>
      <span aria-live="polite">{tips[step]}</span>
      <Button
        variant="cta"
        size="lg"
        onClick={() => setStep((step + 1) % tips.length)}
      >
        {step === tips.length - 1 ? "重新体验" : "下一步"}
      </Button>
      <div className="guide-dots" aria-hidden="true">
        {tips.map((tip, i) => (
          <i key={tip} data-active={step === i} />
        ))}
      </div>
    </div>
  );
}

export function NoteDemo() {
  const [title, setTitle] = useState("周末灵感集");
  const [draft, setDraft] = useState<string | null>(null);
  const [starred, setStarred] = useState(true);
  const [pinned, setPinned] = useState(false);
  const edit = useRef<HTMLButtonElement>(null);

  function finish() {
    setDraft(null);
    // 空标题时保存按钮处于禁用态，等它切回编辑按钮再恢复焦点。
    requestAnimationFrame(() => edit.current?.focus());
  }

  return (
    <form
      className="action-sample note-sample"
      onSubmit={(event) => {
        event.preventDefault();
        if (!draft?.trim()) return;
        setTitle(draft.trim());
        finish();
      }}
    >
      {draft === null ? (
        <div className="note-heading">
          <strong>{title}</strong>
          {pinned && <Pin size={14} aria-label="已置顶" />}
          {starred && (
            <Star size={14} fill="currentColor" aria-label="已收藏" />
          )}
        </div>
      ) : (
        <Input
          aria-label="笔记标题"
          autoFocus
          maxLength={24}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && !event.nativeEvent.isComposing)
              finish();
          }}
        />
      )}
      <div className="row">
        <ButtonGroup aria-label="笔记操作">
          <Button
            variant="clean"
            size="icon"
            aria-label="收藏笔记"
            title="收藏"
            aria-pressed={starred}
            onClick={() => setStarred(!starred)}
          >
            <Star fill={starred ? "currentColor" : "none"} />
          </Button>
          <Button
            variant="clean"
            size="icon"
            aria-label="置顶笔记"
            title="置顶"
            aria-pressed={pinned}
            onClick={() => setPinned(!pinned)}
          >
            <Pin fill={pinned ? "currentColor" : "none"} />
          </Button>
          <CopyButton
            variant="clean"
            text={title}
            aria-label="复制标题"
            title="复制标题"
            disabled={draft !== null}
          />
        </ButtonGroup>
        <Button
          ref={edit}
          variant="floating"
          size="icon"
          type={draft === null ? "button" : "submit"}
          disabled={draft !== null && !draft.trim()}
          aria-label={draft === null ? "编辑标题" : "保存标题"}
          onClick={
            draft === null
              ? (event) => {
                  // 同一个按钮切为 submit 时，避免本次点击直接提交。
                  event.preventDefault();
                  setDraft(title);
                }
              : undefined
          }
        >
          {draft === null ? <Pencil /> : <Check />}
        </Button>
      </div>
    </form>
  );
}
