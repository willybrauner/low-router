import { describe, expect, it, vi } from "vitest"
import { compile } from "path-to-regexp"
import { LowRouter } from "../src"

describe.concurrent("createUrl", () => {
  it("should create url", () => {
    const routes = [
      {
        path: "/",
        name: "a",
      },
      {
        path: "/b",
        name: "b",

        children: [
          {
            path: "/x/:xid",
            name: "x",
            children: [
              {
                path: "/z",
                name: "z",
              },
            ],
          },
        ],
      },
      {
        path: "/c/:id",
        name: "c",
      },
      {
        path: "/f/:id?",
        name: "f",
      },
    ]

    const router = new LowRouter(routes)
    expect(router.createUrl({ name: "a" })).toBe("/")
    expect(router.createUrl({ name: "b" })).toBe("/b")
    expect(router.createUrl({ name: "c", params: { id: "123" } })).toBe("/c/123")
    expect(router.createUrl({ name: "b", params: { id: "123" } })).toBe("/b")
    expect(router.createUrl({ name: "z", params: { xid: "foo" } })).toBe("/b/x/foo/z")

    // not found
    expect(router.createUrl({ name: "no-exist-name" })).toBe(undefined)

    // optional param
    expect(router.createUrl({ name: "f", params: { id: "123" } })).toBe("/f/123")
    expect(router.createUrl({ name: "f" })).toBe("/f")
  })

  it("should create url with params in base", () => {
    const routes = [
      {
        path: "/",
        name: "a",
      },
      {
        path: "/b",
        name: "b",

        children: [
          {
            path: "/x/:xid",
            name: "x",
            children: [
              {
                path: "/z",
                name: "z",
              },
            ],
          },
        ],
      },
      {
        path: "/c/:id",
        name: "c",
      },
      {
        path: "/f/:id?",
        name: "f",
      },
    ]

    const router = new LowRouter(routes, { base: "/:lang/test" })
    expect(router.createUrl({ name: "a", params: { lang: "fr" } })).toBe("/fr/test")
    expect(router.createUrl({ name: "b", params: { lang: "en" } })).toBe("/en/test/b")
    expect(router.createUrl({ name: "c", params: { lang: "en", id: "123" } })).toBe(
      "/en/test/c/123"
    )

    // // not found
    expect(router.createUrl({ name: "no-exist-name", params: { lang: "en" } })).toBe(undefined)

    // // optional param
    expect(router.createUrl({ name: "f", params: { id: "123", lang: "en" } })).toBe(
      "/en/test/f/123"
    )
    expect(router.createUrl({ name: "f", params: { lang: "en" } })).toBe("/en/test/f")
  })

  it("should only compile the path of the named route", () => {
    const routes = [
      { path: "/user/:id", name: "user", children: [{ path: "/edit", name: "edit" }] },
      { path: "/about", name: "about" },
    ]
    // compile throws if a param is missing
    const router = new LowRouter(routes, { compilePath: compile })
    expect(router.createUrl({ name: "about" })).toBe("/about")
    expect(router.createUrl({ name: "edit", params: { id: "1" } })).toBe("/user/1/edit")
  })

  it("should give back the same params once the url is resolved", () => {
    const router = new LowRouter([
      { path: "/user/:id", name: "user", children: [{ path: "/edit", name: "edit" }] },
      { path: "/user/:id/:tab", name: "tab" },
    ])
    for (const id of ["a/b", "a?x=1#top", "café noir", "100%", "%41", ":tab"]) {
      for (const name of ["user", "edit"]) {
        const { context } = router.resolveSync({ name, params: { id } })
        expect(context.route.name).toBe(name)
        expect(context.params).toEqual({ id })
        expect(context.query).toEqual({})
      }
    }
  })

  it("should add the query and the hash", () => {
    const router = new LowRouter([
      { path: "/", name: "home" },
      { path: "/search/:type", name: "search" },
    ])
    const params = { type: "all" }
    expect(router.createUrl({ name: "home", query: { a: "1" } })).toBe("/?a=1")
    expect(router.createUrl({ name: "search", params, query: { q: "foo", page: "2" } })).toBe(
      "/search/all?q=foo&page=2",
    )
    expect(router.createUrl({ name: "search", params, hash: "top" })).toBe("/search/all#top")
    expect(router.createUrl({ name: "search", params, hash: "#top" })).toBe("/search/all#top")
    expect(router.createUrl({ name: "search", params, query: { q: "foo" }, hash: "top" })).toBe(
      "/search/all?q=foo#top",
    )
  })

  it("should ignore an empty query, an empty hash and undefined values", () => {
    const router = new LowRouter([{ path: "/foo", name: "foo" }])
    expect(router.createUrl({ name: "foo", query: {}, hash: "" })).toBe("/foo")
    expect(router.createUrl({ name: "foo", query: { a: undefined, b: "1" } })).toBe("/foo?b=1")
    expect(router.createUrl({ name: "nope", query: { a: "1" }, hash: "top" })).toBe(undefined)
    // context.hash is null without hash
    const { hash } = router.resolveSync("/foo").context
    expect(router.createUrl({ name: "foo", hash })).toBe("/foo")
  })

  it("should give back the same query and hash once the url is resolved", () => {
    const router = new LowRouter([{ path: "/foo", name: "foo" }])
    const query = { q: "a&b=c #1", tag: "café noir" }
    for (const hash of ["café noir", "100%", "a/b?c=d"]) {
      const { context } = router.resolveSync({ name: "foo", query, hash })
      expect(context.query).toEqual(query)
      expect(context.hash).toBe(hash)
    }
  })
})
