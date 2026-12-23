// Type tests, checked by `pnpm test:types`
import { LowRouter, Route, RouteNames } from "../src"

const routes = [
  { path: "/", name: "home" },
  { path: "/plain" },
  {
    path: "/admin",
    name: "admin",
    children: [{ path: "/config", name: "config", children: [{ path: "/user", name: "user" }] }],
  },
] as const satisfies Route[]

declare module "../src/types" {
  interface Register {
    routeName: RouteNames<typeof routes>
  }
}

const router = new LowRouter([])

// registered names, nested ones included
router.createUrl({ name: "home" })
router.createUrl({ name: "admin" })
router.createUrl({ name: "config" })
router.resolve({ name: "user" })
router.resolve("/any/path")

// @ts-expect-error unknown name
router.createUrl({ name: "nope" })
// @ts-expect-error unknown name
router.resolve({ name: "nope" })
// @ts-expect-error unknown name
router.resolveSync({ name: "nope" })
