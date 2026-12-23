// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest"
import { createElement, render } from "preact"
import { act } from "preact/test-utils"
import { forwardRef, lazy as compatLazy } from "preact/compat"
import { createBrowserHistory, LowRouter } from "@wbe/low-router"
import { Link } from "../src/components/Link"
import { Router } from "../src/components/Router"
import { lazy } from "../src/core/lazy"
import {
  EXPECTED_CALLS,
  EXPECTED_HTML,
  EXPECTED_TRANSITIONS,
  navigate,
  usePage,
} from "./stackHelpers"

// @wbe/debug reads localStorage, missing in jsdom without url
vi.stubGlobal("localStorage", { getItem: () => null })

const createPage = (name: string, calls: string[]) =>
  forwardRef((_props, ref) => usePage(name, ref, calls))

describe("Stack, pages with forwardRef", () => {
  it.each([
    ["not lazy", (page) => page],
    ["lazy", (page) => lazy(() => Promise.resolve({ default: page }))],
    ["preact/compat lazy", (page) => compatLazy(() => Promise.resolve({ default: page }))],
  ])("should play out & unmount the previous page, then play in: %s", async (_name, wrap) => {
    const calls: string[] = []
    const { transitions, html } = await navigate(
      createPage("a", calls),
      wrap(createPage("b", calls)),
    )
    expect(transitions).toEqual(EXPECTED_TRANSITIONS)
    expect(calls).toEqual(EXPECTED_CALLS)
    expect(html).toBe(EXPECTED_HTML)
  })
})

describe("Link", () => {
  it("should forward its ref to the anchor", async () => {
    const ref = { current: null }
    const root = document.createElement("div")
    const router = new LowRouter([{ path: "/", name: "home" }])
    const link = createElement(Link, { to: "/", ref }, "home")
    await act(() =>
      render(createElement(Router, { router, history: createBrowserHistory() }, link), root),
    )
    expect(ref.current).toBe(root.querySelector("a"))
    expect(ref.current).not.toBe(null)
    await act(() => render(null, root))
  })
})
