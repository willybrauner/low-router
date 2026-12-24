// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest"
import { LowRouter, Route } from "@wbe/low-router"
import { ROUTERS } from "../src/components/Router"
import { prefetch } from "../src/core/prefetch"
import { clearStaticPropsCache, requestStaticProps } from "../src/core/requestStaticProps"
import { matchRootContext } from "../src/core/matchRootContext"

// @wbe/debug reads localStorage, missing in jsdom without url
vi.stubGlobal("localStorage", { getItem: () => null })

const preload = vi.fn(() => Promise.resolve({ default: () => null }))
const getStaticProps = vi.fn(async (context) => ({ slug: context.params.slug }))

const routes: Route[] = [
  { path: "/", name: "home", action: () => ({ preload }) },
  { path: "/work/:slug", name: "work", action: () => ({ preload }), getStaticProps },
]

const flush = () => new Promise((resolve) => setTimeout(resolve))

const setRouter = (base = "/") => {
  ROUTERS.router = new LowRouter(routes, { base })
  ROUTERS.routes = routes
  ROUTERS.base = base
  ROUTERS.staticPropsCache = {}
}

describe("prefetch", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    setRouter()
  })

  it("should preload the route component & cache its static props", async () => {
    prefetch("/work/foo")
    expect(preload).toHaveBeenCalledTimes(1)
    expect(getStaticProps).toHaveBeenCalledTimes(1)
    await flush()
    expect(ROUTERS.staticPropsCache["/work/foo"]).toEqual({ slug: "foo" })
  })

  it("should give the query and the hash to getStaticProps", () => {
    prefetch({ name: "work", params: { slug: "foo" }, query: { tab: "x" }, hash: "top" })
    expect(getStaticProps.mock.calls[0][0]).toMatchObject({ query: { tab: "x" }, hash: "top" })
  })

  it("should only preload the component of a route without static props", () => {
    prefetch("/")
    expect(preload).toHaveBeenCalledTimes(1)
    expect(getStaticProps).not.toHaveBeenCalled()
  })

  it("should do nothing for an url without route", () => {
    prefetch("/unknown/url/here")
    expect(preload).not.toHaveBeenCalled()
    expect(getStaticProps).not.toHaveBeenCalled()
  })

  it("should reuse the request in flight on navigation", async () => {
    prefetch("/work/foo")
    const { context, url } = matchRootContext(ROUTERS.router, "/work/foo")
    expect(await requestStaticProps(context, url)).toEqual({ slug: "foo" })
    expect(getStaticProps).toHaveBeenCalledTimes(1)
  })

  it("should not request cached static props again", async () => {
    prefetch("/work/foo")
    await flush()
    prefetch("/work/foo")
    expect(getStaticProps).toHaveBeenCalledTimes(1)
  })

  it("should request again after a failure", async () => {
    getStaticProps.mockRejectedValueOnce(new Error("network"))
    prefetch("/work/foo")
    await flush()
    expect(ROUTERS.staticPropsCache["/work/foo"]).toBeUndefined()
    prefetch("/work/foo")
    await flush()
    expect(getStaticProps).toHaveBeenCalledTimes(2)
    expect(ROUTERS.staticPropsCache["/work/foo"]).toEqual({ slug: "foo" })
  })

  it("should prefetch a location under the router base, as a path or a route name", async () => {
    setRouter("/site")
    prefetch("/work/foo")
    prefetch({ name: "work", params: { slug: "bar" } })
    await flush()
    expect(ROUTERS.staticPropsCache["/site/work/foo"]).toEqual({ slug: "foo" })
    expect(ROUTERS.staticPropsCache["/site/work/bar"]).toEqual({ slug: "bar" })
  })

  it("should accept a getStaticProps returning a value or throwing synchronously", async () => {
    getStaticProps.mockImplementationOnce(((context) => ({ slug: context.params.slug })) as any)
    prefetch("/work/foo")
    getStaticProps.mockImplementationOnce(() => {
      throw new Error("sync")
    })
    expect(() => prefetch("/work/bar")).not.toThrow()
    await flush()
    expect(ROUTERS.staticPropsCache["/work/foo"]).toEqual({ slug: "foo" })
    expect(ROUTERS.staticPropsCache["/work/bar"]).toBeUndefined()
  })

  it("should catch a failed preload of the route component", async () => {
    // not a vi.fn: vitest handles the promises returned by its mocks
    const failingPreload = () => Promise.reject(new Error("chunk"))
    ROUTERS.router = new LowRouter([
      { path: "/", name: "home", action: () => ({ preload: failingPreload }) },
    ])
    const onUnhandledRejection = vi.fn()
    process.on("unhandledRejection", onUnhandledRejection)
    prefetch("/")
    await flush()
    process.off("unhandledRejection", onUnhandledRejection)
    expect(onUnhandledRejection).not.toHaveBeenCalled()
  })
})

describe("clearStaticPropsCache", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    setRouter()
  })

  it("should request the static props again", async () => {
    prefetch("/work/foo")
    await flush()
    clearStaticPropsCache()
    expect(ROUTERS.staticPropsCache).toEqual({})
    prefetch("/work/foo")
    await flush()
    expect(getStaticProps).toHaveBeenCalledTimes(2)
    expect(ROUTERS.staticPropsCache["/work/foo"]).toEqual({ slug: "foo" })
  })

  it("should not cache a request started before the clear", async () => {
    getStaticProps.mockResolvedValueOnce({ slug: "old" })
    prefetch("/work/foo")
    clearStaticPropsCache()
    await flush()
    expect(ROUTERS.staticPropsCache).toEqual({})
    prefetch("/work/foo")
    clearStaticPropsCache()
    prefetch("/work/foo")
    expect(getStaticProps).toHaveBeenCalledTimes(3)
  })
})
