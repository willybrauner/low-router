import { defineConfig } from "tsdown"
import { spawn } from "child_process"

export default defineConfig({
  entry: { "low-router": "src/index.ts" },
  clean: true,
  dts: true,
  format: ["esm"],
  name: "low-router",
  target: "esnext",
  minify: true,
  // keep .js as output file extension
  fixedExtension: false,
  async onSuccess() {
    const process = spawn("npx size-limit", { shell: true })
    process.stdout.on("data", (data) => console.log(data.toString()))
  },
})
