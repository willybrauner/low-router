import { describe, expect, it, vi } from "vitest"
import { lazy } from "../src/core/lazy"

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
})
