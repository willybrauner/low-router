import { describe, expect, it, vi } from "vitest"
import { LowRouter, Route } from "@wbe/low-router"
import { getStaticPropsFromUrl } from "../src/core/getStaticPropsFromUrl"

const getStaticProps = vi.fn(async (context) => ({ slug: context.params.slug }))
const routes: Route[] = [{ path: "/work/:slug", name: "work", getStaticProps }]

describe("getStaticPropsFromUrl", () => {
  it("should return the static props of the matching route", async () => {
    const router = new LowRouter(routes)
    expect(await getStaticPropsFromUrl("/work/foo", router)).toEqual({
      "/work/foo": { slug: "foo" },
    })
  })

  it("should return undefined if no route matches the url", async () => {
    const router = new LowRouter(routes)
    expect(await getStaticPropsFromUrl("/nope", router)).toBe(undefined)
  })
})
