import { memo } from "react";

export function Mark() {
  return (
    <svg
      width="34"
      height="30"
      viewBox="0 0 34 30"
      fill="none"
      aria-hidden="true"
    >
      {[0, 7, 14].map((y) => (
        <path
          key={y}
          d={`M3 ${10 + y} C 10 ${10 + y},10 ${2 + y},17 ${6 + y} S24 ${11 + y},31 ${4 + y}`}
          stroke="currentColor"
          strokeWidth="4.6"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

// 两组贝塞尔曲线共享渐变，交叠处由线条密度自然形成波峰。
export const Waves = memo(function Waves() {
  return (
    <svg
      className="waves"
      aria-hidden="true"
      viewBox="0 0 1200 360"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="tide">
          <stop stopColor="#80d3ff" stopOpacity="0" />
          <stop offset=".27" stopColor="#84c9ff" stopOpacity=".1" />
          <stop offset=".47" stopColor="#518bff" />
          <stop offset=".64" stopColor="#2456ee" />
          <stop offset=".81" stopColor="#01b7ff" />
          <stop offset="1" stopColor="#466bff" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#tide)" strokeWidth="1">
        {Array.from({ length: 96 }, (_, i) => {
          const t = i / 95;
          return (
            <path
              key={i}
              opacity={0.2 + 0.54 * t}
              d={`M0 ${360 - t * 108} C 260 ${375 - t * 85}, 400 ${350 + t * 180}, 626 ${147 + t * 198} S 957 ${492 - 456 * t}, 1240 ${-115 + t * 375}`}
            />
          );
        })}
        {Array.from({ length: 64 }, (_, i) => (
          <path
            key={i}
            opacity=".28"
            d={`M100 ${305 + i * 3} C450 ${430 - i * 2},560 ${140 + i * 5},790 ${267 + i * 2} S1090 ${170 - i * 5},1260 ${120 + i * 4}`}
          />
        ))}
      </g>
    </svg>
  );
});

export function Prism() {
  return (
    <svg className="prism" aria-hidden="true" viewBox="0 0 240 180" fill="none">
      <defs>
        <linearGradient id="edge" x1="0" y1="0" x2=".8" y2="1">
          <stop stopColor="#b4f6ff" />
          <stop offset=".48" stopColor="#4d86ff" />
          <stop offset=".76" stopColor="#546dff" />
          <stop offset="1" stopColor="#d6eaff" />
        </linearGradient>
        <linearGradient id="plate" x1="0" y1="0" x2=".2" y2="1">
          <stop stopColor="#488dff" stopOpacity=".7" />
          <stop offset=".65" stopColor="#3267f7" stopOpacity=".23" />
          <stop offset="1" stopColor="#91dfff" stopOpacity=".7" />
        </linearGradient>
        <path
          id="tile"
          d="M48 50 Q40 45 48 40 L110 9 Q120 4 130 9 L192 40 Q200 45 192 50 L130 81 Q120 86 110 81Z"
        />
      </defs>
      {[3, 2, 1, 0].map((i) => (
        <g
          key={i}
          opacity={1 - i * 0.15}
          transform={`translate(0,${i * 24 + 8})`}
        >
          <use
            href="#tile"
            y="4"
            stroke="url(#edge)"
            strokeWidth=".9"
            fill="#1947bc"
            fillOpacity=".48"
          />
          <use
            href="#tile"
            stroke="url(#edge)"
            strokeWidth="1.6"
            fill="url(#plate)"
          />
          {i === 0 && (
            <g transform="translate(88 40) scale(1.85 .96)" color="white">
              <Mark />
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}

export function Landscape() {
  return (
    <svg
      aria-hidden="true"
      className="landscape"
      viewBox="0 0 400 280"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="sunset" x2="0" y2="1">
          <stop stopColor="#3c80ba" />
          <stop offset=".38" stopColor="#ffbb91" />
          <stop offset=".54" stopColor="#ff9e60" />
          <stop offset="1" stopColor="#512a59" />
        </linearGradient>
        <radialGradient id="sun">
          <stop stopColor="#fff8d0" />
          <stop offset=".33" stopColor="#fff4c9" />
          <stop offset=".35" stopColor="#ffeba0" stopOpacity=".64" />
          <stop offset="1" stopColor="#ffbb78" stopOpacity="0" />
        </radialGradient>
        <filter id="grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".88"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <rect width="400" height="280" fill="url(#sunset)" />
      <circle cx="297" cy="99" r="78" fill="url(#sun)" />
      {["#b16571", "#91546a", "#5d4060", "#383452", "#17233f"].map(
        (color, j) => {
          const points = Array.from({ length: 201 }, (_, i) => {
            const x = i * 2;
            const y =
              135 +
              j * 29 +
              Math.sin(i * 0.024 + j * 1.4) * 30 +
              Math.sin(i * 0.066 + j) * 7 +
              Math.sin(i * 0.173 + j) * 3 +
              Math.cos(i * 0.791 + j) * 1.5 +
              Math.sin(i * 2.3);
            return `${x},${y}`;
          });
          return (
            <polygon
              key={color}
              fill={color}
              points={`0,280 ${points.join(" ")} 400,280`}
            />
          );
        },
      )}
      <rect
        width="400"
        height="280"
        filter="url(#grain)"
        opacity=".14"
        style={{ mixBlendMode: "overlay" }}
      />
    </svg>
  );
}
