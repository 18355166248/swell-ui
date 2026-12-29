import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

// 每个像素到圆角矩形内核的向量就是外法线。R/G 分别编码水平和垂直
// 采样偏移，0.5 为中性值。中心接近原图，弧边向内取样，形成透镜翻折。
export function fillLensMap(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  radius = Math.min(width, height) / 2,
) {
  for (let y = 0; y < height; y++) {
    const dy = y + 0.5 - Math.max(radius, Math.min(y + 0.5, height - radius));
    for (let x = 0; x < width; x++) {
      const dx = x + 0.5 - Math.max(radius, Math.min(x + 0.5, width - radius));
      const distance = Math.hypot(dx, dy);
      const t = Math.min(1, distance / radius);
      const strength = (127 * (0.06 * t + 0.94 * t ** 4)) / (distance || 1);
      const i = (y * width + x) * 4;
      data[i] = 127.5 - dx * strength;
      data[i + 1] = 127.5 - dy * strength;
      data[i + 3] = 255;
    }
  }
}

async function createMap(width: number, height: number, radius: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const pixels = ctx.createImageData(width, height);
  fillLensMap(pixels.data, width, height, radius);
  ctx.putImageData(pixels, 0, 0);
  // 先验证本地位移图可以加载（例如宿主 CSP 可能禁止 data:）。
  const image = new Image();
  image.src = canvas.toDataURL();
  await image.decode();
  return { width, height, radius, src: image.src };
}

export function GlassRefraction() {
  const id = useId();
  const svg = useRef<SVGSVGElement>(null);
  // undefined 表示还在准备，null 表示不支持或加载失败。
  const [map, setMap] = useState<Awaited<ReturnType<typeof createMap>>>();

  useEffect(() => {
    const button = svg.current?.parentElement;
    // 解析 url() 不代表能对 backdrop 执行 SVG 滤镜，保守限定 Chromium。
    if (
      !button ||
      !/\b(?:Chrome|Chromium)\//.test(navigator.userAgent) ||
      !window.CSS?.supports("backdrop-filter", "url(#lens)") ||
      !window.SVGFEDisplacementMapElement ||
      !window.ResizeObserver
    ) {
      setMap(null);
      return;
    }
    let revision = 0;
    const observer = new ResizeObserver(() => {
      const current = ++revision;
      const { offsetWidth: width, offsetHeight: height } = button;
      // 仅随布局尺寸重建小图，动画缩放、滚动和背景变化都交给合成器。
      if (!width || !height || width * height > 262144) {
        setMap(null);
        return;
      }
      // 以实际圆角宽度决定折射带，胶囊和圆形最多延伸至短边的一半。
      const corner = getComputedStyle(button).borderTopLeftRadius;
      const limit = Math.min(width, height) / 2;
      const pixels =
        parseFloat(corner) * (corner.endsWith("%") ? limit / 50 : 1);
      const radius = Math.min(limit, Math.max(1, pixels || 1));
      createMap(width, height, radius)
        .catch(() => null)
        .then((next) => {
          if (current === revision) setMap(next);
        });
    });
    // 位移图按 offsetWidth / offsetHeight 生成，仅改变内边距也要更新。
    observer.observe(button, { box: "border-box" });
    return () => {
      revision++;
      observer.disconnect();
    };
  }, []);

  useLayoutEffect(() => {
    const button = svg.current?.parentElement;
    if (!button || !map) return;
    button.style.setProperty("--sw-lens", `url("#${id}")`);
    button.dataset.swRefraction = "active";
    return () => {
      button.style.removeProperty("--sw-lens");
      delete button.dataset.swRefraction;
    };
  }, [map, id]);

  return (
    <svg
      ref={svg}
      aria-hidden="true"
      data-sw-lens-fallback={map === null || undefined}
      style={{ position: "absolute", width: 0, height: 0 }}
    >
      {map && (
        <filter
          id={id}
          x="0"
          y="0"
          width={map.width}
          height={map.height}
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          {/* 零尺寸 SVG 内百分比会算成零，位移图必须显式使用按钮尺寸。 */}
          <feImage
            href={map.src}
            x="0"
            y="0"
            width={map.width}
            height={map.height}
            preserveAspectRatio="none"
            result="lens"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="lens"
            scale={map.radius * 1.12}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      )}
    </svg>
  );
}
