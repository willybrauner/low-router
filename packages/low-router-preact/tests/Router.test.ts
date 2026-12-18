// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest"
import { createElement, render } from "preact"
import { act } from "preact/test-utils"
import { createBrowserHistory, LowRouter, Route } from "@wbe/low-router"
import { Router } from "../src/components/Router"
import { Stack } from "../src/components/Stack"
import { prefetch } from "../src/core/prefetch"

// @wbe/debug reads localStorage, missing in jsdom without url
vi.stubGlobal("localStorage", { getItem: () => null })

// flush the requests, then the preact effects & renders
const flush = () => act(() => new Promise((resolve) => setTimeout(resolve)))

describe("Router", () => {
  it("should not keep the static props of a previous page of the same route", async () => {
    const routes: Route[] = [
      {
        path: "/work/:slug",
        name: "work",
        action: () => (props) => createElement("p", null, `${props.title} ${props.badge ?? ""}`),
        getStaticProps: async ({ params }) =>
          params.slug === "a" ? { title: "a", badge: "badge-a" } : { title: "b" },
      },
    ]
    window.history.replaceState(null, "", "/work/a")
    const history = createBrowserHistory()
    const root = document.createElement("div")
    await act(() =>
      render(
        createElement(
          Router,
          { router: new LowRouter(routes), history },
          createElement(Stack, null),
        ),
        root,
      ),
    )
    await flush()
    // cached by the prefetch, the navigation takes the cache
    prefetch("/work/b")
    await flush()
    await act(() => history.push("/work/b"))
    await flush()
    const pages = root.querySelectorAll("p")
    expect(pages[pages.length - 1].textContent.trim()).toBe("b")
    await act(() => render(null, root))
  })

  it("should keep the props of each page of the same route while both are mounted", async () => {
    const routes: Route[] = [
      {
        path: "/work/:slug",
        name: "work",
        action: () => (props) => createElement("p", null, `${props.title} ${props.badge ?? ""}`),
        getStaticProps: async ({ params }) =>
          params.slug === "a" ? { title: "a", badge: "badge-a" } : { title: "b" },
      },
    ]
    window.history.replaceState(null, "", "/work/a")
    const history = createBrowserHistory()
    const root = document.createElement("div")
    await act(() =>
      render(
        createElement(
          Router,
          { router: new LowRouter(routes), history },
          createElement(Stack, null),
        ),
        root,
      ),
    )
    await flush()
    await act(() => history.push("/work/b"))
    await flush()
    // no ref forwarding in the page component: the default transition never runs,
    // so both pages stay mounted, as during a transition
    const pages = root.querySelectorAll("p")
    expect(pages.length).toBe(2)
    // the previous page keeps its own props, not the ones of the new page:
    // contexts of a same route share the route object, props must live on the context
    expect(pages[0].textContent.trim()).toBe("a badge-a")
    expect(pages[1].textContent.trim()).toBe("b")
    await act(() => render(null, root))
  })
})
