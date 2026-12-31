// 仅在跑 Ego 前生成到本地预览目录，独立读取已构建的包入口和 CSS。
import { copyFile, writeFile } from "node:fs/promises";
import { renderToString } from "react-dom/server";
import { build } from "vite";
import { fixture } from "./admin.fixture.mjs";

const outDir = "dist/tests/admin";
await build({
  publicDir: false,
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    outDir,
    lib: {
      entry: {
        fixture: "tests/admin.fixture.mjs",
        styles: "tests/styles.fixture.tsx",
      },
      formats: ["es"],
      fileName: (_, name) => name + ".js",
    },
  },
});
await copyFile(
  new URL(import.meta.resolve("@swell/ui/styles.css")),
  outDir + "/styles.css",
);
await writeFile(
  outDir + "/index.html",
  `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><title>后台组件回归</title><link rel="icon" href="../../swell.svg"><link rel="stylesheet" href="./styles.css"></head>
<body><button id="hydrate">水合</button><div id="root">${renderToString(fixture)}</div>
<script type="module" src="./fixture.js"></script></body></html>`,
);
await writeFile(
  outDir + "/styles.html",
  `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>窄屏样式回归</title><link rel="stylesheet" href="./styles.css"></head>
<body><div id="root"></div><script type="module" src="./styles.js"></script></body></html>`,
);
