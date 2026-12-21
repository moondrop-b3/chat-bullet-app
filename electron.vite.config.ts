import { resolve } from "path";
import { defineConfig, externalizeDepsPlugin } from "electron-vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
  },
  renderer: {
    resolve: {
      alias: {
        "@renderer": resolve("src/renderer/src"),
      },
    },
    plugins: [vue()],
    server: {
      host: true,
    },
    build: {
      // CSP が data: のフォントを許可しないため、インライン化しない
      assetsInlineLimit: 0,
      rollupOptions: {
        input: {
          admin: resolve("src/renderer/src/pages/admin/index.html"),
          overlay: resolve("src/renderer/src/pages/overlay/index.html"),
          web: resolve("src/renderer/src/pages/web/index.html"),
          xss: resolve("src/renderer/src/pages/xss/index.html"),
        },
      },
    },
  },
});
