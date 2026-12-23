// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest"
import { createElement, render } from "preact"
import { act } from "preact/test-utils"
import { createBrowserHistory, LowRouter } from "@wbe/low-router"
import { Link } from "../src/components/Link"
import { Router } from "../src/components/Router"

// @wbe/debug reads localStorage, missing in jsdom without url
vi.stubGlobal("localStorage", { getItem: () => null })

describe("Link", () => {
  it("should forward its ref to the anchor", async () => {
    const ref: { current: HTMLAnchorElement | null } = { current: null }
    const root = document.createElement("div")
    const router = new LowRouter([{ path: "/", name: "home" }])
    const children = createElement(Link, { to: "/", ref, children: "home" })
    await act(() =>
      render(createElement(Router, { router, history: createBrowserHistory(), children }), root),
    )
    expect(ref.current).not.toBe(null)
    expect(ref.current).toBe(root.querySelector("a"))
    await act(() => render(null, root))
  })
})
