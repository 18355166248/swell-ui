import { useEffect, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Check,
  Download,
  Eye,
  Plus,
  Save,
  Sparkles,
  Star,
  Waves,
} from "lucide-react";
import {
  AnimatedTabs,
  Button,
  ButtonGroup,
  CopyButton,
  RippleButton,
  ShimmerButton,
  type ButtonMaterial,
} from "@swell/ui";
import "./ButtonMaterials.css";

const materials = [
  { value: "default", label: "默认" },
  { value: "frosted", label: "磨砂" },
  { value: "glass", label: "透明玻璃" },
  { value: "liquid", label: "真实折射" },
] as const;

const alignments = [
  ["左对齐", AlignLeft],
  ["居中", AlignCenter],
  ["右对齐", AlignRight],
] as const;

export function ButtonMaterials({
  material,
  onChange,
}: {
  material: ButtonMaterial;
  onChange: (material: ButtonMaterial) => void;
}) {
  const [selected, setSelected] = useState("raised");
  const [starred, setStarred] = useState(false);
  const [alignment, setAlignment] = useState("居中");
  const [saving, setSaving] = useState<"idle" | "loading" | "success">("idle");
  const [copyError, setCopyError] = useState(false);

  useEffect(() => {
    if (location.hash === "#button-materials")
      document.getElementById("button-materials")?.scrollIntoView();
  }, []);

  useEffect(() => {
    if (saving === "idle") return;
    const timer = setTimeout(
      () => setSaving(saving === "loading" ? "success" : "idle"),
      saving === "loading" ? 1600 : 1400,
    );
    return () => clearTimeout(timer);
  }, [saving]);

  const prop = `material="${material}"`;
  const samples = [
    {
      name: "primary",
      code: `<Button ${prop}><Check /> 确认</Button>`,
      control: (
        <Button material={material}>
          <Check /> 确认
        </Button>
      ),
    },
    {
      name: "raised",
      code: `<Button variant="raised" ${prop} startIcon={<Save />}>保存</Button>`,
      control: (
        <Button
          variant="raised"
          material={material}
          startIcon={<Save />}
          loading={saving === "loading"}
          success={saving === "success"}
          onClick={() => setSaving("loading")}
        >
          保存
        </Button>
      ),
    },
    {
      name: "cta",
      code: `<Button variant="cta" ${prop}>下一步</Button>`,
      control: (
        <Button variant="cta" material={material}>
          下一步
        </Button>
      ),
    },
    {
      name: "clean",
      code: `<Button variant="clean" ${prop} aria-pressed={${starred}}><Star /> 收藏</Button>`,
      control: (
        <Button
          variant="clean"
          material={material}
          aria-pressed={starred}
          onClick={() => setStarred(!starred)}
        >
          <Star fill={starred ? "currentColor" : "none"} /> 收藏
        </Button>
      ),
    },
    {
      name: "floating",
      code: `<Button variant="floating" size="icon" ${prop} aria-label="添加"><Plus /></Button>`,
      control: (
        <Button
          variant="floating"
          size="icon"
          material={material}
          aria-label="添加"
        >
          <Plus />
        </Button>
      ),
    },
    {
      name: "group",
      code: `<ButtonGroup ${prop} aria-label="对齐方式">\n${alignments.map(([label, Icon]) => `  <Button variant="clean" size="icon" aria-label="${label}" aria-pressed={${alignment === label}}><${Icon.displayName} /></Button>`).join("\n")}\n</ButtonGroup>`,
      control: (
        <ButtonGroup material={material} aria-label="对齐方式">
          {alignments.map(([label, Icon]) => (
            <Button
              key={label}
              variant="clean"
              size="icon"
              aria-label={label}
              aria-pressed={alignment === label}
              onClick={() => setAlignment(label)}
            >
              <Icon />
            </Button>
          ))}
        </ButtonGroup>
      ),
    },
    {
      name: "secondary",
      code: `<Button variant="secondary" ${prop}>稍后</Button>`,
      control: (
        <Button variant="secondary" material={material}>
          稍后
        </Button>
      ),
    },
    {
      name: "outline",
      code: `<Button variant="outline" ${prop}><Download /> 导出</Button>`,
      control: (
        <Button variant="outline" material={material}>
          <Download /> 导出
        </Button>
      ),
    },
    {
      name: "ghost",
      code: `<Button variant="ghost" ${prop}><Eye /> 预览</Button>`,
      control: (
        <Button variant="ghost" material={material}>
          <Eye /> 预览
        </Button>
      ),
    },
    {
      name: "danger",
      code: `<Button variant="danger" ${prop}>移除</Button>`,
      control: (
        <Button variant="danger" material={material}>
          移除
        </Button>
      ),
    },
    {
      name: "shimmer",
      code: `<ShimmerButton ${prop}><Sparkles /> 生成</ShimmerButton>`,
      control: (
        <ShimmerButton material={material}>
          <Sparkles /> 生成
        </ShimmerButton>
      ),
    },
    {
      name: "ripple",
      code: `<RippleButton ${prop}><Waves /> 波纹</RippleButton>`,
      control: (
        <RippleButton material={material}>
          <Waves /> 波纹
        </RippleButton>
      ),
    },
  ];
  const snippet = samples.find(({ name }) => name === selected)!.code;

  return (
    <section
      id="button-materials"
      className="material-lab"
      aria-label="按钮材质"
    >
      <div className="material-head">
        <div>
          <h3>按钮材质</h3>
          <p>点击按钮试用并查看代码</p>
        </div>
        <AnimatedTabs
          aria-label="切换按钮材质"
          items={materials}
          value={material}
          onValueChange={onChange}
        />
      </div>
      <div className="material-stage">
        <svg
          aria-hidden="true"
          className="material-tide"
          viewBox="0 0 1100 280"
          preserveAspectRatio="none"
        >
          {Array.from({ length: 36 }, (_, i) => (
            <path
              key={i}
              d={`M-40 ${65 + i * 9} C170 ${-240 + i * 17} 320 ${412 - i * 11} 550 ${110 + i * 3} S850 ${-56 + i * 12} 1170 ${123 - i * 6}`}
            />
          ))}
        </svg>
        {samples.map(({ name, control }) => (
          <div
            key={name}
            className="material-sample"
            data-selected={name === selected}
          >
            <div
              onClick={(event) => {
                // 样例按钮本身仍处理原有动作，键盘触发的 click 也能选中代码。
                if ((event.target as Element).closest("button"))
                  setSelected(name);
              }}
            >
              {control}
            </div>
            <code>{name}</code>
          </div>
        ))}
      </div>
      <div className="material-code">
        <code>{snippet}</code>
        <CopyButton
          aria-label="复制按钮代码"
          material={material}
          text={snippet}
          onCopied={() => setCopyError(false)}
          onCopyError={() => setCopyError(true)}
        />
      </div>
      <p role="status" className="material-fallback">
        当前环境无法折射，已回退到透明玻璃。
      </p>
      {copyError && <p role="status">无法访问剪贴板，请手动复制代码。</p>}
    </section>
  );
}
