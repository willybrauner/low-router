import { defineConfig } from "vitest/config"

const PREACT_TESTS = "packages/low-router-preact/tests/**/*.test.ts"

export default defineConfig({
  test: {
    projects: [
      { test: { name: "low-router", include: ["packages/low-router/tests/**/*.test.ts"] } },
      { test: { name: "preact-11", include: [PREACT_TESTS] } },
      {
        // same tests on preact 10, except the "ref" prop: preact 10 needs forwardRef
        resolve: { alias: [{ find: /^preact(?=\/|$)/, replacement: "preact-10" }] },
        test: { name: "preact-10", include: [PREACT_TESTS], exclude: ["**/*.ref-prop.test.ts"] },
      },
    ],
  },
})
