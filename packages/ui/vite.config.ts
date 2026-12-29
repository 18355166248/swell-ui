import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    lib: {
      entry: "build.ts",
      formats: ["es"],
      fileName: "index",
      cssFileName: "styles",
    },
    // 保留宿主的 React 和 Motion 上下文，避免打包多份运行时。
    rollupOptions: {
      external: (id) =>
        !id.startsWith(".") && !id.startsWith("/") && !id.startsWith("\0"),
    },
  },
  test: { environment: "jsdom", setupFiles: ["./tests/setup.ts"] },
});
