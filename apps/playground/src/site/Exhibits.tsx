import { useState } from "react";
import { ArrowUpRight, Check, Minus, Plus, Waves, X } from "lucide-react";
import {
  AnimatedTabs,
  Button,
  MorphingDialog,
  MorphingDialogClose,
  MorphingDialogContainer,
  MorphingDialogContent,
  MorphingDialogDescription,
  MorphingDialogTitle,
  MorphingDialogTrigger,
  NumberCounter,
  RippleButton,
  ShimmerButton,
  TiltCard3D,
  TiltCard3DItem,
} from "@swell/ui";
import { SiteCopy, StatusIsland, useSite } from "./Controls.js";
import { materials } from "./routes.js";

const exhibits = [
  ["RippleButton", "按下按钮，从落点泛起波纹"],
  ["NumberCounter", "增减数值，观察每一位数字的滚动"],
  ["ShimmerButton", "点击收藏，查看状态切换"],
  ["TiltCard3D", "移动指针改变视角，点击切换景深"],
] as const;
type Exhibit = (typeof exhibits)[number][0];

function LiveExample({ name }: { name: Exhibit }) {
  const { material, changeMaterial } = useSite();
  const [count, setCount] = useState(128);
  const [active, setActive] = useState(false);
  const [error, setError] = useState(false);
  const surface = material === "liquid" ? "glass" : material;
  const toggle = () => setActive(!active);
  const prop = `material="${material}"`;
  const examples = {
    RippleButton: {
      demo: (
        <RippleButton material={material} size="lg">
          轻触水面
        </RippleButton>
      ),
      code: `<RippleButton ${prop} size="lg">轻触水面</RippleButton>`,
    },
    NumberCounter: {
      demo: (
        <div className="site-line">
          <Button
            material={material}
            size="icon"
            aria-label="减少"
            onClick={() => setCount(count - 1)}
          >
            <Minus />
          </Button>
          <NumberCounter value={count} className="exhibit-number" />
          <Button
            material={material}
            size="icon"
            aria-label="增加"
            onClick={() => setCount(count + 1)}
          >
            <Plus />
          </Button>
        </div>
      ),
      code: `const [count, setCount] = useState(128);
return (
  <div>
    <Button ${prop} onClick={() => setCount(count - 1)}>−</Button>
    <NumberCounter value={count} />
    <Button ${prop} onClick={() => setCount(count + 1)}>+</Button>
  </div>
);`,
    },
    ShimmerButton: {
      demo: (
        <ShimmerButton
          material={material}
          aria-pressed={active}
          onClick={toggle}
        >
          {active && <Check />}
          {active ? "已收藏" : "收藏"}
        </ShimmerButton>
      ),
      code: `const [saved, setSaved] = useState(false);
return (
  <ShimmerButton ${prop} aria-pressed={saved}
    onClick={() => setSaved(!saved)}>
    {saved ? "已收藏" : "收藏"}
  </ShimmerButton>
);`,
    },
    TiltCard3D: {
      demo: (
        <TiltCard3D surface={surface} className="exhibit-depth">
          <TiltCard3DItem translateZ={active ? 65 : 12}>
            <Button material={material} onClick={toggle}>
              景深 {active ? 65 : 12} px
            </Button>
          </TiltCard3DItem>
        </TiltCard3D>
      ),
      code: `const [deep, setDeep] = useState(false);
return (
  <TiltCard3D surface="${surface}">
    <TiltCard3DItem translateZ={deep ? 65 : 12}>
      <Button ${prop} onClick={() => setDeep(!deep)}>
        景深 {deep ? 65 : 12} px
      </Button>
    </TiltCard3DItem>
  </TiltCard3D>
);`,
    },
  };
  const { demo, code } = examples[name];
  return (
    <>
      <div className="exhibit-stage">{demo}</div>
      <AnimatedTabs
        aria-label="切换示例材质"
        items={materials}
        value={material}
        onValueChange={changeMaterial}
      />
      <div className="site-row code-head">
        <StatusIsland />
        <SiteCopy
          aria-label="复制示例代码"
          text={code}
          onCopied={() => setError(false)}
          onCopyError={() => setError(true)}
        />
      </div>
      <pre>
        <code>{code}</code>
      </pre>
      {error && <p role="alert">无法访问剪贴板，请选中代码手动复制。</p>}
    </>
  );
}

export function Exhibits() {
  return (
    <section className="site-section" aria-labelledby="exhibit-title">
      <div className="site-row">
        <h2 id="exhibit-title">组件展台</h2>
        <a href="#gallery" className="site-line">
          全部组件 <ArrowUpRight size={16} />
        </a>
      </div>
      <div className="exhibits">
        {exhibits.map(([name, hint]) => (
          <MorphingDialog key={name}>
            <MorphingDialogTrigger
              aria-label={"体验 " + name}
              className={"exhibit " + name}
            >
              <span className="site-row">
                {name} <ArrowUpRight size={20} />
              </span>
              <span className="exhibit-art" aria-hidden="true">
                {name === "RippleButton" && (
                  <span>
                    <Waves /> 轻触水面
                  </span>
                )}
                {name === "NumberCounter" && (
                  <NumberCounter value={12864} locales="en-US" />
                )}
                {name === "ShimmerButton" && (
                  <span className="sw-shimmer">收藏</span>
                )}
                {name === "TiltCard3D" && (
                  <span>
                    <Waves /> Swell
                  </span>
                )}
              </span>
            </MorphingDialogTrigger>
            <MorphingDialogContainer>
              <MorphingDialogContent
                className="exhibit-panel"
                surface="frosted"
              >
                <div className="site-row">
                  <MorphingDialogTitle>{name}</MorphingDialogTitle>
                  <MorphingDialogClose asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="关闭示例"
                    >
                      <X />
                    </Button>
                  </MorphingDialogClose>
                </div>
                <MorphingDialogDescription>{hint}</MorphingDialogDescription>
                <LiveExample name={name} />
              </MorphingDialogContent>
            </MorphingDialogContainer>
          </MorphingDialog>
        ))}
      </div>
    </section>
  );
}
