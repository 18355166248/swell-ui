import { useMotionPreference as useReducedMotion } from "../motion/useMotionPreference.js";
import { cn } from "../utils/cn.js";

export type BackgroundBeamsProps = {
  className?: string;
  count?: number;
};

export function BackgroundBeams({
  className,
  count = 18,
}: BackgroundBeamsProps) {
  const reduced = useReducedMotion();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 900 400"
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      className={cn(
        "swell:pointer-events-none swell:absolute swell:inset-0 swell:h-full swell:w-full swell:text-sw-ink",
        className,
      )}
    >
      {Array.from({ length: count }, (_, i) => {
        const t = i / Math.max(1, count - 1);
        const d = `M -20 ${150 + 280 * t} C 220 ${180 + 250 * t}, 320 ${-160 + 670 * t}, 560 ${110 + 170 * t} S 800 ${360 - 360 * t}, 950 ${-100 + 340 * t}`;
        const duration = 6 + (i % 5);
        return (
          <g key={i}>
            <path d={d} opacity="0.09" />
            {!reduced && (
              <path
                d={d}
                pathLength="1"
                strokeDasharray="0.09 1.2"
                opacity="0.28"
                strokeWidth="1.5"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  values="0.1;-1"
                  begin={`-${(i * 3.7) % duration}s`}
                  dur={`${duration}s`}
                  repeatCount="indefinite"
                />
              </path>
            )}
          </g>
        );
      })}
    </svg>
  );
}
