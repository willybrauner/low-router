import { defineConfig } from "tsdown"

export default defineConfig({
  entry: { "low-router-preact": "src/index.ts" },
  clean: true,
  dts: true,
  format: ["esm"],
  name: "low-router-preact",
  target: "esnext",
  minify: true,
  // keep .js as output file extension
  fixedExtension: false,
})
