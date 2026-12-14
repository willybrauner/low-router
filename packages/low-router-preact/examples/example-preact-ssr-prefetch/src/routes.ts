import { lazy } from "@wbe/low-router-preact"
import { Route, RouteContext } from "@wbe/low-router"
import HomePage from "./pages/HomePage"
import { addLog } from "./helpers/logs"

const CODE_LATENCY = 600
const STATIC_PROPS_LATENCY = 1000

// Simulated network latency, client side only
const fakeLatency = (ms: number): Promise<void> =>
  import.meta.env.SSR ? Promise.resolve() : new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Lazy page: its code is loaded by prefetch, before the navigation
 */
const lazyPage = <T>(name: string, load: () => Promise<{ default: T }>) =>
  lazy(async () => {
    addLog(`${name} code: loading`)
    await fakeLatency(CODE_LATENCY)
    const module = await load()
    addLog(`${name} code: loaded`)
    return module
  })

/**
 * Slow getStaticProps: requested by prefetch, before the navigation
 */
const slowStaticProps =
  <T>(getProps: (context: RouteContext) => T) =>
  async (context: RouteContext): Promise<T> => {
    addLog(`${context.pathname} getStaticProps: requesting`)
    await fakeLatency(STATIC_PROPS_LATENCY)
    addLog(`${context.pathname} getStaticProps: resolved`)
    return getProps(context)
  }

const AboutPage = lazyPage("AboutPage", () => import("./pages/AboutPage"))
const WorkPage = lazyPage("WorkPage", () => import("./pages/WorkPage"))

export const routes = [
  {
    path: "/",
    name: "home",
    action: () => HomePage,
    getStaticProps: slowStaticProps(() => ({ title: "hello home" })),
  },
  {
    path: "/about",
    name: "about",
    action: () => AboutPage,
    getStaticProps: slowStaticProps(() => ({ title: "hello about" })),
  },
  {
    path: "/work/:id",
    name: "work",
    action: () => WorkPage,
    getStaticProps: slowStaticProps((context) => ({ title: `hello work ${context.params.id}` })),
  },
] as const satisfies Route[]
