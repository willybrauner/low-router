import { createElement, render } from "preact"
import { act } from "preact/test-utils"
import { useImperativeHandle, useRef } from "preact/hooks"
import { createBrowserHistory, LowRouter, Route } from "@wbe/low-router"
import { Router } from "../src/components/Router"
import { Stack, StackTransitionsParams } from "../src/components/Stack"

// flush the requests, then the preact effects & renders
export const flush = () => act(() => new Promise((resolve) => setTimeout(resolve)))

// exposes the page API to the Stack, as a route page does
export const usePage = (name: string, ref: any, calls: string[]) => {
  const rootRef = useRef<HTMLElement>(null)
  useImperativeHandle(
    ref,
    () => ({
      name,
      root: rootRef.current,
      playIn: async () => void calls.push(`${name} playIn`),
      playOut: async () => void calls.push(`${name} playOut`),
    }),
    [],
  )
  return createElement("p", { ref: rootRef }, name)
}

// go from page a to page b, & return what the Stack did
export const navigate = async (PageA: any, PageB: any) => {
  const routes: Route[] = [
    { path: "/a", name: "a", action: () => PageA },
    { path: "/b", name: "b", action: () => PageB },
  ]
  const transitions: { prev: string; current: string; root: string }[] = []
  const custom = async ({ prev, current, unmountPrev }: StackTransitionsParams) => {
    transitions.push({
      prev: prev?.name,
      current: current?.name,
      root: current?.root?.textContent,
    })
    await prev?.playOut()
    unmountPrev()
    await current?.playIn()
  }
  window.history.replaceState(null, "", "/a")
  const history = createBrowserHistory()
  const root = document.createElement("div")
  const app = createElement(
    Router,
    { router: new LowRouter(routes), history },
    createElement(Stack, { transitions: custom }),
  )
  await act(() => render(app, root))
  await flush()
  await act(() => history.push("/b"))
  await flush()
  await flush()
  const html = root.innerHTML
  await act(() => render(null, root))
  return { transitions, html }
}

export const EXPECTED_TRANSITIONS = [
  { prev: undefined, current: "a", root: "a" },
  { prev: "a", current: "b", root: "b" },
]
export const EXPECTED_CALLS = ["a playIn", "a playOut", "b playIn"]
export const EXPECTED_HTML = "<div><p>b</p></div>"
