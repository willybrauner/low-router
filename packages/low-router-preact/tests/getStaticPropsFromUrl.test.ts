import { describe, expect, it } from "vitest"
import { LowRouter } from "@wbe/low-router"
import { getStaticPropsFromUrl } from "../src/core/getStaticPropsFromUrl"

describe("getStaticPropsFromUrl", () => {
  it("should return undefined if no route matches the url", async () => {
    const router = new LowRouter([{ path: "/foo", name: "foo" }])
    expect(await getStaticPropsFromUrl("/nope", router)).toBe(undefined)
  })
})
