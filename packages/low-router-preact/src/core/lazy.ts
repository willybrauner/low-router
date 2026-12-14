import { RouteContext } from "@wbe/low-router"
import debug from "@wbe/debug"
import { lazy as preactLazy } from "../preact-deps"

const log = debug("low-router-preact:lazy")

/**
 * Lazy component with a `preload` method, called by prefetch & before the static props request
 * @example const HomePage = lazy(() => import("./HomePage"))
 */
export function lazy<T>(load: () => Promise<{ default: T }>): T & { preload: typeof load } {
  // one promise shared by preload & the render of the lazy component
  let promise: ReturnType<typeof load>
  // the module, once loaded
  let module: { default: T }
  // forgotten on failure, to load again on the next call
  const preload = () =>
    (promise ??= load().then(
      (m) => (module = m),
      (e) => {
        promise = undefined
        throw e
      },
    ))
  // a loaded module is given synchronously: preact lazy renders it without suspending
  // (hydration, render after preload)
  const loader = () =>
    module ? { then: (resolve: (m: { default: T }) => void) => resolve(module) } : preload()
  return Object.assign(preactLazy(loader as any) as T, { preload })
}

/**
 * Start loading the code of the route component, if it is a lazy component with preload
 */
export function preloadRouteComponent(context: RouteContext): void {
  const component = context.route.action?.(context)
  if (typeof component?.preload === "function")
    component.preload().catch((e) => log("preload failed", e))
}
