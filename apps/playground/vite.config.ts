import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss()],
  // 开发时热更新源码，构建时走包的真实 exports。
  resolve: {
    alias:
      command === "serve"
        ? {
            "@swell/ui/styles.css": new URL(
              "../../packages/ui/src/tokens/theme.css",
              import.meta.url,
            ).pathname,
            "@swell/ui": new URL(
              "../../packages/ui/src/index.ts",
              import.meta.url,
            ).pathname,
          }
        : undefined,
  },
}));
