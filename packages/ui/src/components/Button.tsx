import { cva, type VariantProps } from "class-variance-authority";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";
import { AnimatePresence, motion, type AnimationOptions } from "motion/react";
import {
  createContext,
  useContext,
  type ComponentProps,
  type PointerEvent,
  type ReactNode,
} from "react";
import { press, spring, easeOut } from "../motion/presets.js";
import type { SwellElementProps } from "../motion/props.js";
import { useMotionPreference } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";
import { GlassRefraction } from "./GlassRefraction.js";

const buttonStyles = cva(
  "sw-control sw-button swell:relative swell:inline-flex swell:shrink-0 swell:items-center swell:justify-center swell:whitespace-nowrap swell:rounded-sw-control swell:font-medium swell:select-none swell:transition-colors swell:disabled:opacity-55 swell:[&_svg]:shrink-0 swell:[&_svg]:size-[1.15em]",
  {
    variants: {
      variant: {
        clean:
          "swell:border swell:border-sw-line swell:bg-sw-surface swell:text-sw-ink",
        raised: "swell:bg-sw-accent swell:text-sw-surface",
        cta: "swell:bg-sw-primary swell:text-sw-inverse",
        floating: "swell:bg-sw-accent swell:text-sw-surface",
        glass: "swell:bg-sw-surface swell:text-sw-ink",
        shimmer: "sw-shimmer swell:bg-sw-primary swell:text-sw-inverse",
        primary:
          "swell:bg-sw-primary swell:text-sw-inverse swell:enabled:hover:bg-sw-primary/85",
        secondary:
          "swell:bg-sw-soft swell:text-sw-ink swell:enabled:hover:bg-sw-line",
        outline:
          "swell:border swell:border-sw-line swell:text-sw-ink swell:enabled:hover:bg-sw-soft",
        ghost: "swell:text-sw-ink swell:enabled:hover:bg-sw-soft",
        danger:
          "swell:bg-sw-danger swell:text-white swell:enabled:hover:bg-sw-danger/90",
      },
      size: {
        sm: "swell:h-8 swell:px-3 swell:text-xs",
        md: "swell:h-10 swell:px-4 swell:text-sm",
        lg: "swell:h-12 swell:px-5 swell:text-base",
        icon: "swell:size-10 swell:text-base",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonMaterial = "default" | "frosted" | "glass" | "liquid";

const GroupMaterial = createContext<ButtonMaterial>("default");

function materialClass(material: ButtonMaterial) {
  if (material === "default") return;
  return material === "frosted" ? "sw-material" : "sw-material sw-glass-button";
}

export type ButtonProps = SwellElementProps<"button"> &
  VariantProps<typeof buttonStyles> & {
    /** 提供前置图标时，加载和完成仅替换图标，按钮文字始终可见。 */
    startIcon?: ReactNode;
    /** 显式材质优先于旧版 glass + refraction 写法。 */
    material?: ButtonMaterial;
    /** 仅旧版 variant="glass" 且省略 material 时生效。 */
    refraction?: boolean;
    loading?: boolean;
    success?: boolean;
  };

export function Button(props: ButtonProps) {
  return <ButtonSurface {...props} />;
}

const glassPress = {
  ...press,
  whileTap: { scale: 0.95, y: 1 },
  transition: { ...press.transition, stiffness: 410, damping: 18 },
};

function lightGlass(event: PointerEvent<HTMLButtonElement>) {
  if (event.defaultPrevented || event.button !== 0 || event.isPrimary === false)
    return;
  const button = event.currentTarget;
  // 用当前可见边界的百分比定位，回弹缩放时光点仍跟随按下位置。
  const box = button.getBoundingClientRect();
  if (!box.width || !box.height) return;
  const x = ((event.clientX - box.left) / box.width) * 100;
  const y = ((event.clientY - box.top) / box.height) * 100;
  button.style.setProperty("--sw-glass-point", `${x}% ${y}%`);
  // 部分浏览器触摸时会推迟 :active。隐式指针捕获在抬手和取消时都会释放。
  if (event.pointerType === "touch") button.dataset.swGlassTouch = "";
}

// 波纹须直接以按钮为定位容器，文字层的 blur 滤镜会改变绝对定位原点。
export function ButtonSurface({
  overlay,
  material,
  refraction,
  startIcon,
  variant,
  size,
  loading,
  success,
  disabled,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps & { overlay?: ReactNode }) {
  const reduced = useMotionPreference();
  const group = useContext(GroupMaterial);
  // 整组共享一个材质面和一张位移图，分段只负责交互。
  const segment = group !== "default";
  const legacy =
    variant === "glass" ? (refraction ? "liquid" : "glass") : "default";
  const surface = segment ? group : (material ?? legacy);
  const styled = surface !== "default";
  const glass = surface === "glass" || surface === "liquid";
  const gesture = glass ? glassPress : press;
  const visible = {
    opacity: 1,
    scale: 1,
    y: 0,
    filter: "blur(0px)",
    rotate: 0,
  };
  const hidden = reduced
    ? { ...visible, opacity: 0 }
    : {
        opacity: 0,
        scale: 0.86,
        y: 5,
        filter: "blur(4px)",
        rotate: size === "icon" ? -40 : 0,
      };
  // Motion 在挂载时缓存系统偏好，直接给每次过渡传入当前值，双向切换都无需重挂按钮。
  const transition = reduced
    ? { duration: 0, reduceMotion: true }
    : { ...spring, opacity: easeOut, filter: easeOut, reduceMotion: false };
  const pressTransition = {
    ...(props.transition ?? gesture.transition),
    reduceMotion: reduced,
  } satisfies AnimationOptions;
  const blocked = disabled || loading;
  const state = loading ? "loading" : success ? "success" : "idle";
  const inline = Boolean(startIcon);
  const feedback = loading ? (
    <LoaderCircle className="swell:motion-safe:animate-sw-spin" />
  ) : (
    <Check />
  );
  return (
    <motion.button
      {...props}
      onPointerDown={
        glass && !blocked
          ? (event) => {
              props.onPointerDown?.(event);
              lightGlass(event);
            }
          : props.onPointerDown
      }
      onLostPointerCapture={(event) => {
        // 按住时可能切换材质，释放时仍需清掉之前的触点高光。
        delete event.currentTarget.dataset.swGlassTouch;
        props.onLostPointerCapture?.(event);
      }}
      onTap={blocked ? undefined : props.onTap}
      whileHover={
        reduced
          ? undefined
          : (props.whileHover ?? (blocked ? undefined : gesture.whileHover))
      }
      whileTap={
        reduced
          ? undefined
          : (props.whileTap ?? (blocked ? undefined : gesture.whileTap))
      }
      transition={pressTransition}
      type={type}
      disabled={blocked}
      aria-busy={loading || undefined}
      data-variant={variant ?? "primary"}
      data-material={surface}
      data-status={state}
      className={cn(
        buttonStyles({ variant: styled ? null : variant, size }),
        styled && variant === "shimmer" && "sw-shimmer",
        segment ? "sw-segment" : materialClass(surface),
        inline && "sw-inline-feedback",
        className,
      )}
    >
      {!segment && surface === "liquid" && <GlassRefraction key={variant} />}
      {glass && <span aria-hidden="true" className="sw-glass-light" />}
      {overlay}
      {/* 保留原内容参与布局和可访问名称计算，状态图标不改变按钮宽度。 */}
      <motion.span
        className="swell:inline-flex swell:items-center swell:justify-center swell:gap-2"
        initial={false}
        animate={inline || state === "idle" ? visible : hidden}
        transition={transition}
      >
        {inline ? (
          <>
            <span aria-hidden="true" className="sw-start-icon">
              {state === "idle" ? startIcon : feedback}
            </span>
            <span className="sw-button-label">{children}</span>
          </>
        ) : (
          children
        )}
        {variant === "cta" && size !== "icon" && (
          <span aria-hidden="true" className="sw-cta-arrow">
            <ArrowRight />
          </span>
        )}
      </motion.span>
      <AnimatePresence initial={false} mode="popLayout">
        {!inline && state !== "idle" && (
          <motion.span
            key={state}
            aria-hidden="true"
            className="swell:absolute swell:inset-0 swell:inline-flex swell:items-center swell:justify-center"
            initial={hidden}
            animate={visible}
            exit={hidden}
            transition={transition}
          >
            {feedback}
          </motion.span>
        )}
      </AnimatePresence>
      {state !== "idle" && (
        <span className="swell:sr-only" role="status">
          {loading ? "处理中" : "已完成"}
        </span>
      )}
    </motion.button>
  );
}

export type ShimmerButtonProps = Omit<ButtonProps, "variant">;

export function ShimmerButton(props: ShimmerButtonProps) {
  return <Button {...props} variant="shimmer" />;
}

export type ButtonGroupProps = ComponentProps<"div"> & {
  "aria-label": string;
  material?: ButtonMaterial;
};

// 同组操作仍是独立按钮，保留原生 Tab 顺序和各自的禁用状态。
export function ButtonGroup({
  className,
  material = "default",
  children,
  ...props
}: ButtonGroupProps) {
  return (
    <div
      {...props}
      role="group"
      data-material={material}
      className={cn(
        "sw-button-group swell:inline-flex",
        materialClass(material),
        className,
      )}
    >
      <GroupMaterial.Provider value={material}>
        {children}
      </GroupMaterial.Provider>
      {material === "liquid" && <GlassRefraction />}
    </div>
  );
}
