import { defineConfig, UserConfig } from "vite"
import preact from "@preact/preset-vite"
import checker from "vite-plugin-checker"

export default defineConfig((): UserConfig => {
  return {
    base: "/",
    resolve: {
      // one preact instance, the linked low-router-preact resolves its own otherwise
      dedupe: ["preact"],
      alias: {
        "~": "/",
        react: "preact/compat",
        "react-dom": "preact/compat",
      },
    },

    plugins: [
      preact(),
      checker({
        typescript: true,
        enableBuild: true,
        overlay: true,
        terminal: true,
      }),
    ],
  }
})
