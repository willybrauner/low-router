import { defineConfig } from "vite"
import preact from "@preact/preset-vite"

export default defineConfig({
  // one preact instance, the linked low-router-preact resolves its own otherwise
  resolve: { dedupe: ["preact"] },
  plugins: [preact()],
})
