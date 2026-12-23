// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest"
import { createBrowserHistory, LowRouter } from "../src"

// @wbe/debug reads localStorage, missing in jsdom without url
vi.stubGlobal("localStorage", { getItem: () => null })

describe("createBrowserHistory", () => {
  beforeEach(() => window.history.replaceState({}, "", "/"))

  it("should split the pushed url into pathname, search and hash", () => {
    const history = createBrowserHistory()
    const listener = vi.fn()
    const unlisten = history.listen(listener)
    history.push("/search?q=foo#top")
    unlisten()
    expect(listener).toHaveBeenCalledWith({
      location: { pathname: "/search", search: "?q=foo", hash: "#top" },
      action: "PUSH",
    })
  })

  it("should give the router the right query and hash", () => {
    const router = new LowRouter([{ path: "/search" }])
    const history = createBrowserHistory()
    const listener = vi.fn(({ location: { pathname, search, hash } }) =>
      router.matchRoute(pathname + search + hash),
    )
    const unlisten = history.listen(listener)
    history.push("/search?q=foo#top")
    unlisten()
    const context = listener.mock.results[0].value
    expect(context.query).toEqual({ q: "foo" })
    expect(context.hash).toBe("top")
  })

  it("should keep the current pathname when only the search is pushed", () => {
    const history = createBrowserHistory()
    history.push("/search?page=1")
    const listener = vi.fn()
    const unlisten = history.listen(listener)
    history.push("?page=2")
    unlisten()
    expect(listener.mock.calls[0][0].location).toEqual({
      pathname: "/search",
      search: "?page=2",
      hash: "",
    })
  })

  it("should not add a history entry when the current url is pushed", () => {
    const history = createBrowserHistory()
    const listener = vi.fn()
    const unlisten = history.listen(listener)
    const { length } = window.history
    history.push("/about")
    history.push("/about")
    history.push("/about")
    unlisten()
    expect(window.history.length).toBe(length + 1)
    expect(listener.mock.calls.map(([{ action }]) => action)).toEqual([
      "PUSH",
      "REPLACE",
      "REPLACE",
    ])
  })

  it("should add a history entry when only the search or the hash changes", () => {
    const history = createBrowserHistory()
    const { length } = window.history
    history.push("/about")
    history.push("/about?tab=a")
    history.push("/about?tab=a#team")
    expect(window.history.length).toBe(length + 3)
  })
})
