// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest"
import { createElement, render } from "preact"
import { act } from "preact/test-utils"
import { createBrowserHistory, LowRouter, Route } from "@wbe/low-router"
import { Router } from "../src/components/Router"
import { Stack } from "../src/components/Stack"
import { prefetch } from "../src/core/prefetch"
import { useCreateRouter } from "../src/hooks/useCreateRouter"
import { useRouter } from "../src/hooks/useRouter"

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

  describe("when only the query or the hash changes", () => {
    const mount = async (getStaticProps?: Route["getStaticProps"]) => {
      const Page = (p) => createElement("p", null, `${p.query.q} ${p.hash} ${p.data}`)
      const routes: Route[] = [
        { path: "/search", name: "search", action: () => Page, getStaticProps },
      ]
      window.history.replaceState(null, "", "/search?q=a")
      const history = createBrowserHistory()
      const root = document.createElement("div")
      const transitions = vi.fn(async () => {})
      let router: ReturnType<typeof useRouter>
      const Spy = () => {
        router = useRouter()
        return null
      }
      const children = [createElement(Stack, { transitions }), createElement(Spy, null)]
      await act(() =>
        render(createElement(Router, { router: new LowRouter(routes), history, children }), root),
      )
      await flush()
      return {
        push: async (url: string) => {
          await act(() => history.push(url))
          await flush()
        },
        pages: () => [...root.querySelectorAll("p")],
        text: () => [...root.querySelectorAll("p")].map((p) => p.textContent),
        getRouter: () => router,
        transitions,
        unmount: () => act(() => render(null, root)),
      }
    }

    it("should update the page without transition", async () => {
      const app = await mount()
      const [page] = app.pages()
      const count = app.transitions.mock.calls.length
      await app.push("/search?q=b")
      expect(app.text()).toEqual(["b null undefined"])
      await app.push("/search?q=b#top")
      expect(app.text()).toEqual(["b top undefined"])
      expect(app.getRouter().currentContext.query).toEqual({ q: "b" })
      expect(app.getRouter().prevContext).toBe(null)
      // same element: the page stays mounted
      expect(app.pages()[0]).toBe(page)
      expect(app.transitions.mock.calls.length).toBe(count)
      await app.unmount()
    })

    it("should request the static props once by query", async () => {
      const getStaticProps = vi.fn(async ({ query }) => ({ data: `data-${query.q}` }))
      const app = await mount(getStaticProps)
      expect(app.text()).toEqual(["a null data-a"])
      await app.push("/search?q=b")
      expect(app.text()).toEqual(["b null data-b"])
      await app.push("/search?q=b#top")
      expect(app.text()).toEqual(["b top data-b"])
      await app.push("/search?q=a")
      expect(app.text()).toEqual(["a null data-a"])
      expect(getStaticProps).toHaveBeenCalledTimes(2)
      await app.unmount()
    })

    it("should not reuse the props rendered by the server in a nested router", async () => {
      const List = (p) => createElement("p", null, `${p.query.q} ${p.data}`)
      const About = () => {
        const router = useCreateRouter({ from: "about", id: 2 })
        return createElement(Router, { router }, createElement(Stack, null))
      }
      const getStaticProps = async ({ query }) => ({ data: `data-${query.q}` })
      const children = [{ path: "/list", name: "list", action: () => List, getStaticProps }]
      const routes: Route[] = [{ path: "/about", name: "about", action: () => About, children }]
      window.history.replaceState(null, "", "/about/list?q=a")
      const history = createBrowserHistory()
      const initialStaticProps = { "/about/list": { data: "server-a" } }
      const root = document.createElement("div")
      const router = new LowRouter(routes)
      await act(() =>
        render(
          createElement(
            Router,
            { router, history, initialStaticProps },
            createElement(Stack, null),
          ),
          root,
        ),
      )
      await flush()
      expect(root.querySelector("p").textContent).toBe("a server-a")
      await act(() => history.push("/about/list?q=b"))
      await flush()
      expect(root.querySelector("p").textContent).toBe("b data-b")
      await act(() => render(null, root))
    })

    it("should ignore the static props of a previous navigation", async () => {
      const delays = { a: 0, slow: 20, fast: 0 }
      const app = await mount(async ({ query }) => {
        await new Promise((resolve) => setTimeout(resolve, delays[query.q]))
        return { data: query.q }
      })
      await app.push("/search?q=slow")
      await app.push("/search?q=fast")
      await act(() => new Promise((resolve) => setTimeout(resolve, 40)))
      expect(app.text()).toEqual(["fast null fast"])
      await app.unmount()
    })
  })
})
