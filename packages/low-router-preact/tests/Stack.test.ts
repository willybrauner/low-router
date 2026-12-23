// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest"
import { createElement, FunctionComponent, Ref, render } from "preact"
import { act } from "preact/test-utils"
import { useImperativeHandle, useRef } from "preact/hooks"
import { forwardRef, lazy as compatLazy } from "preact/compat"
import { createBrowserHistory, LowRouter, Route } from "@wbe/low-router"
import { Router } from "../src/components/Router"
import { RouteRef, Stack, StackTransitionsParams } from "../src/components/Stack"
import { lazy } from "../src/core/lazy"

// @wbe/debug reads localStorage, missing in jsdom without url
vi.stubGlobal("localStorage", { getItem: () => null })

type Page = FunctionComponent<{ ref?: Ref<RouteRef> }>
type CreatePage = (name: string, calls: string[]) => Page

// a route page: exposes its API to the Stack
const usePage = (name: string, ref: Ref<RouteRef> | undefined, calls: string[]) => {
  const rootRef = useRef<HTMLParagraphElement>(null)
  useImperativeHandle(
    ref,
    () => ({
      name,
      root: rootRef.current!,
      playIn: async () => void calls.push(`${name} playIn`),
      playOut: async () => void calls.push(`${name} playOut`),
    }),
    [],
  )
  return createElement("p", { ref: rootRef }, name)
}

const forwardRefPage: CreatePage = (name, calls) =>
  forwardRef<RouteRef>((_props, ref) => usePage(name, ref, calls))

const refPropPage: CreatePage = (name, calls) => (props: { ref?: Ref<RouteRef> }) =>
  usePage(name, props.ref, calls)

const WRAPPERS: [string, (page: Page) => Page][] = [
  ["not lazy", (page) => page],
  ["lazy", (page) => lazy(() => Promise.resolve({ default: page }))],
  ["preact/compat lazy", (page) => compatLazy(() => Promise.resolve({ default: page }))],
]

const testNavigation = (createPage: CreatePage) =>
  it.each(WRAPPERS)(
    "should play out & unmount the previous page, then play in: %s",
    async (_name, wrap) => {
      const calls: string[] = []
      const PageA = createPage("a", calls)
      const PageB = wrap(createPage("b", calls))
      const routes: Route[] = [
        { path: "/a", name: "a", action: () => PageA },
        { path: "/b", name: "b", action: () => PageB },
      ]
      const received: (string | undefined)[][] = []
      const transitions = async ({ prev, current, unmountPrev }: StackTransitionsParams) => {
        received.push([prev?.name, current?.name, current?.root?.textContent])
        await prev?.playOut()
        unmountPrev()
        await current?.playIn()
      }
      window.history.replaceState(null, "", "/a")
      const history = createBrowserHistory()
      const root = document.createElement("div")
      const router = new LowRouter(routes)
      const children = createElement(Stack, { transitions })
      await act(() => render(createElement(Router, { router, history, children }), root))
      await act(() => history.push("/b"))
      // the transition is over: only the page b is mounted, & played in
      await vi.waitFor(() => {
        expect(root.innerHTML).toBe("<div><p>b</p></div>")
        expect(calls).toEqual(["a playIn", "a playOut", "b playIn"])
      })
      expect(received).toEqual([
        [undefined, "a", "a"],
        ["a", "b", "b"],
      ])
      await act(() => render(null, root))
    },
  )

describe("Stack, pages with forwardRef", () => {
  testNavigation(forwardRefPage)
})

describe("Stack, pages with ref as a prop", () => {
  testNavigation(refPropPage)
})
