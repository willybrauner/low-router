// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest"
import { lazy } from "../src/core/lazy"
import {
  EXPECTED_CALLS,
  EXPECTED_HTML,
  EXPECTED_TRANSITIONS,
  navigate,
  usePage,
} from "./stackHelpers"

// @wbe/debug reads localStorage, missing in jsdom without url
vi.stubGlobal("localStorage", { getItem: () => null })

const createPage =
  (name: string, calls: string[]) =>
  ({ ref }: { ref?: any }) =>
    usePage(name, ref, calls)

// preact 11 only: preact 10 removes ref from the props
describe("Stack, pages with ref as a prop", () => {
  it.each([
    ["not lazy", (page) => page],
    ["lazy", (page) => lazy(() => Promise.resolve({ default: page }))],
  ])("should play out & unmount the previous page, then play in: %s", async (_name, wrap) => {
    const calls: string[] = []
    const { transitions, html } = await navigate(
      createPage("a", calls),
      wrap(createPage("b", calls)),
    )
    expect(transitions).toEqual(EXPECTED_TRANSITIONS)
    expect(calls).toEqual(EXPECTED_CALLS)
    expect(html).toBe(EXPECTED_HTML)
  })
})
