// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest"
import { createElement, render } from "preact"
import { act } from "preact/test-utils"
import { createBrowserHistory, LowRouter } from "@wbe/low-router"
import { Link } from "../src/components/Link"
import { Router } from "../src/components/Router"
import { setLocation } from "../src/core/setLocation"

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

  it("should add the query and the hash to the url", async () => {
    window.history.replaceState(null, "", "/")
    const to = {
      name: "work",
      params: { slug: "a/b" },
      query: { tab: "x", page: undefined },
      hash: "top",
    }
    const root = document.createElement("div")
    const router = new LowRouter([
      { path: "/", name: "home" },
      { path: "/work/:slug", name: "work" },
    ])
    const children = createElement(Link, { to, children: "work" })
    await act(() =>
      render(createElement(Router, { router, history: createBrowserHistory(), children }), root),
    )
    expect(root.querySelector("a").getAttribute("href")).toBe("/work/a%2Fb?tab=x#top")
    await act(() => setLocation(to))
    const { pathname, search, hash } = window.location
    expect(pathname + search + hash).toBe("/work/a%2Fb?tab=x#top")
    await act(() => render(null, root))
  })

  it("should be active on a path with accents", async () => {
    window.history.replaceState(null, "", "/work/café")
    const root = document.createElement("div")
    const router = new LowRouter([{ path: "/work/:slug", name: "work" }])
    const children = [
      createElement(Link, { to: "/work/café", children: "raw" }),
      createElement(Link, { to: { name: "work", params: { slug: "café" } }, children: "name" }),
      createElement(Link, { to: "/work/the", children: "other" }),
    ]
    await act(() =>
      render(createElement(Router, { router, history: createBrowserHistory(), children }), root),
    )
    const classes = [...root.querySelectorAll("a")].map((a) => a.className)
    expect(classes).toEqual(["Link active", "Link active", "Link"])
    await act(() => render(null, root))
  })

  it("should stay active when the page gets a query or a hash", async () => {
    window.history.replaceState(null, "", "/about?tab=a#team")
    const root = document.createElement("div")
    const router = new LowRouter([{ path: "/about", name: "about" }])
    const links = ["/about", "/about?tab=a", "/about?tab=b", "/about#team", "/about#jobs", "/"]
    const children = links.map((to) => createElement(Link, { to, children: to }))
    await act(() =>
      render(createElement(Router, { router, history: createBrowserHistory(), children }), root),
    )
    const active = [...root.querySelectorAll("a.active")].map((a) => a.textContent)
    expect(active).toEqual(["/about", "/about?tab=a", "/about#team"])
    await act(() => render(null, root))
  })
})
