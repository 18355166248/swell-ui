import { useEffect, useRef } from "react";
import { MeshGradient } from "@swell/ui";
import swell from "./swell.webp";
import "./Wave.css";

export function Wave({ paused, home }: { paused: boolean; home: boolean }) {
  const scene = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = scene.current!;
    const highlight = lens.current!;
    if (paused) return;
    const motion = matchMedia(
      "(prefers-reduced-motion: no-preference) and (any-hover: hover)",
    );

    // 只移动一层局部反光，触摸和减弱动效模式不跟随指针。
    function track(event: PointerEvent) {
      if (!motion.matches || event.pointerType === "touch") return;
      const bounds = node.getBoundingClientRect();
      highlight.style.transform = `translate3d(${event.clientX - bounds.left}px,${event.clientY - bounds.top}px,0)`;
      highlight.style.opacity = "1";
    }
    function stop() {
      highlight.style.opacity = "0";
    }
    node.addEventListener("pointermove", track);
    node.addEventListener("pointerleave", stop);
    return () => {
      stop();
      node.removeEventListener("pointermove", track);
      node.removeEventListener("pointerleave", stop);
    };
  }, [paused]);

  return (
    <div className="site-wave" aria-hidden="true" data-paused={paused}>
      <div className="wave-art" ref={scene}>
        <img
          src={swell}
          alt=""
          width="2172"
          height="724"
          fetchPriority="high"
          draggable={false}
        />
        <div className="wave-caustics" style={{ maskImage: `url("${swell}")` }}>
          <div className="wave-lens" ref={lens} />
        </div>
        <div className="wave-glint" />
      </div>
      {home && <MeshGradient className="wave-mesh" speed={paused ? 0 : 1} />}
    </div>
  );
}
