import { describe, expect, it } from "vitest"
import { createMatcher } from "../src"

describe("path to regex", () => {
  it("should parse the path", () => {
    const path = "/foo"

    const matcher = createMatcher()
    expect(matcher(path, "/foo")).toEqual([true, {}, {}, null])
    expect(matcher(path, "foo")).toEqual([false, {}, {}, null])
    expect(matcher(path, "/other")).toEqual([false, {}, {}, null])
  })

  it("should parse the path with param", () => {
    const path = "/test/:id"
    const matcher = createMatcher()
    expect(matcher(path, "/test/foo")).toEqual([true, { id: "foo" }, {}, null])
    expect(matcher(path, "/test/foo/")).toEqual([true, { id: "foo" }, {}, null])
    expect(matcher(path, "/test/bar")).toEqual([true, { id: "bar" }, {}, null])
    expect(matcher(path, "/test")).toEqual([false, {}, {}, null])
    expect(matcher(path, "/test/bar/foo")).toEqual([false, { id: "bar" }, {}, null])
  })

  it("should parse the path with optional param", () => {
    const path = "/test/:id?"
    const matcher = createMatcher()
    expect(matcher(path, "/test/foo")).toEqual([true, { id: "foo" }, {}, null])
    expect(matcher(path, "/test")).toEqual([true, { id: undefined }, {}, null])
  })

  it("should parse the path with wildcard", () => {
    const path = "/test/:id*"
    const matcher = createMatcher()
    expect(matcher(path, "/test/foo")).toEqual([true, { id: "foo" }, {}, null])
    expect(matcher(path, "/test/foo/bar/zo")).toEqual([true, { id: "foo/bar/zo" }, {}, null])
  })

  it("should parse the path with query params", () => {
    const path = "/test"
    const matcher = createMatcher()
    expect(matcher(path, "/test?lang=en&cat=super")).toEqual([
      true,
      {},
      { lang: "en", cat: "super" },
      null,
    ])
  })

  it("should parse the path with params & query params", () => {
    const path = "/test/:id?"
    const matcher = createMatcher()
    expect(matcher(path, "/test/foo?lang=en")).toEqual([true, { id: "foo" }, { lang: "en" }, null])
    expect(matcher(path, "/test/?lang=en")).toEqual([true, { id: undefined }, { lang: "en" }, null])
    expect(matcher(path, "/test?lang=en")).toEqual([true, { id: undefined }, { lang: "en" }, null])
  })

  it("should parse the path with hashes", () => {
    const path = "/test"
    const matcher = createMatcher()
    expect(matcher(path, "/test#foo")).toEqual([true, {}, {}, "foo"])
    expect(matcher(path, "/test#foobar")).toEqual([true, {}, {}, "foobar"])
    expect(matcher(path, "/tt#foobar")).toEqual([false, {}, {}, "foobar"])
  })

  it("should parse the path with params, query and hash", () => {
    const path = "/test/:id"
    const matcher = createMatcher()
    expect(matcher(path, "/test/id?lang=en&cat=bla#foo")).toEqual([
      true,
      {
        id: "id",
      },
      {
        lang: "en",
        cat: "bla",
      },
      "foo",
    ])
  })

  it("should returns params even if pattern and path doesn't match", () => {
    const path = "/base/:lang/a-propos/bar"
    const matcher = createMatcher()
    expect(matcher(path, "/base/fr/a-propos/bar")).toEqual([true, { lang: "fr" }, {}, null])
    expect(matcher(path, "/base/fr/a-propos/bar/b")).toEqual([false, { lang: "fr" }, {}, null])
    expect(matcher(path, "/base/fr/a-propos")).toEqual([false, { lang: "fr" }, {}, null])
  })

  it("should decode the params", () => {
    const matcher = createMatcher()
    expect(matcher("/tag/:t", "/tag/caf%C3%A9%20noir")[1]).toEqual({ t: "café noir" })
    expect(matcher("/tag/:t", "/tag/café noir")[1]).toEqual({ t: "café noir" })
    expect(matcher("/tag/:t", "/tag/a%2Fb")).toEqual([true, { t: "a/b" }, {}, null])
    expect(matcher("/:path*", "/caf%C3%A9/noir")[1]).toEqual({ path: "café/noir" })
  })

  it("should decode the params once", () => {
    const matcher = createMatcher()
    expect(matcher("/tag/:t", "/tag/%2541")[1]).toEqual({ t: "%41" })
  })

  it("should keep the raw param if it is malformed", () => {
    const matcher = createMatcher()
    expect(matcher("/tag/:t", "/tag/100%")).toEqual([true, { t: "100%" }, {}, null])
  })

  it("should match a static path with accents, encoded or not", () => {
    const matcher = createMatcher()
    for (const pattern of ["/été/:id", "/%C3%A9t%C3%A9/:id"]) {
      expect(matcher(pattern, "/été/1")).toEqual([true, { id: "1" }, {}, null])
      expect(matcher(pattern, "/%C3%A9t%C3%A9/1")).toEqual([true, { id: "1" }, {}, null])
    }
  })

  it("should decode the hash", () => {
    const matcher = createMatcher()
    expect(matcher("/foo", "/foo#caf%C3%A9")[3]).toBe("café")
    expect(matcher("/foo", "/foo#100%")[3]).toBe("100%")
  })
})
