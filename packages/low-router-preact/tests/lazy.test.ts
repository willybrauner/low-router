// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest"
import { h, render } from "preact"
import { lazy } from "../src/core/lazy"

// @wbe/debug reads localStorage, missing in jsdom without url
vi.stubGlobal("localStorage", { getItem: () => null })

describe("lazy", () => {
  it("should call the loader once", async () => {
    const load = vi.fn(() => Promise.resolve({ default: () => null }))
    const Component = lazy(load)
    expect(Component.preload()).toBe(Component.preload())
    expect(load).toHaveBeenCalledTimes(1)
  })

  it("should call the loader again after a failure", async () => {
    const load = vi.fn(() => Promise.resolve({ default: () => null }))
    load.mockRejectedValueOnce(new Error("chunk"))
    const Component = lazy(load)
    await expect(Component.preload()).rejects.toThrow("chunk")
    await expect(Component.preload()).resolves.toBeDefined()
    expect(load).toHaveBeenCalledTimes(2)
  })

  it("should render a preloaded component without suspending", async () => {
    const Component = lazy(() => Promise.resolve({ default: () => h("p", null, "page") }))
    await Component.preload()
    const root = document.createElement("div")
    // no Suspense boundary: a suspension would render nothing
    render(h(Component, null), root)
    expect(root.innerHTML).toBe("<p>page</p>")
  })
})
