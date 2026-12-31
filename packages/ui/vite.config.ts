import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    lib: {
      entry: {
        index: "build.ts",
        mobile: "src/mobile.ts",
        desktop: "src/desktop.ts",
        admin: "src/admin.ts",
      },
      formats: ["es"],
      fileName: (_, name) => name + ".js",
      cssFileName: "styles",
    },
    // 保留宿主的 React 和 Motion 上下文，避免打包多份运行时。
    rollupOptions: {
      // 组件间循环或跨分包重导出可能改变宿主的模块执行顺序。
      onwarn(warning, warn) {
        if (
          warning.code === "CIRCULAR_DEPENDENCY" ||
          warning.code === "CYCLIC_CROSS_CHUNK_REEXPORT"
        ) {
          throw new Error(warning.message);
        }
        warn(warning);
      },
      external: (id) =>
        !id.startsWith(".") && !id.startsWith("/") && !id.startsWith("\0"),
    },
  },
  test: { environment: "jsdom", setupFiles: ["./tests/setup.ts"] },
});
