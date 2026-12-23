import debug from "@wbe/debug"
import {
  PathnameOrObject,
  ResolveResult,
  Route,
  RouteContext,
  RouteParams,
  RouterOptions,
} from "./types"
import { createMatcher, Matcher } from "./utils/createMatcher"
import { compilePath as defaultCompilePath, CompilePath } from "./utils/compilePath"
import { normalizePath } from "./utils/normalizePath"

const log = debug("low-router")
/**
 * LowRouter
 */
export class LowRouter {
  routes: Route[]
  currentContext: RouteContext | undefined
  options: Partial<RouterOptions>
  matcher: Matcher
  compilePath: CompilePath

  constructor(routes: Route[], options: Partial<RouterOptions> = {}) {
    this.routes = routes
    this.options = options
    this.options.base = this.options.base || "/"
    this.options.id = this.options.id || 1

    this.#log("routes", this.routes)
    this.#log("options", this.options)

    this.matcher = this.options.matcher || createMatcher()
    this.compilePath = this.options.compilePath || defaultCompilePath
    this.options.onInit?.()
  }

  /**
   * Resolve
   * return a Promise witch return the action result
   */
  public async resolve(pathnameOrObject: PathnameOrObject): Promise<ResolveResult> {
    const obj = this.#resolver(pathnameOrObject)
    if (!obj.context) return obj
    if (typeof obj.context.route?.action === "function") {
      obj.response = await obj.context.route.action(obj.context)
    }
    this.options.onResolve?.(obj)
    return Promise.resolve(obj)
  }

  /**
   * ResolveSync
   * return response synchronously
   */
  public resolveSync(pathnameOrObject: PathnameOrObject): ResolveResult {
    const obj = this.#resolver(pathnameOrObject)
    if (!obj.context) return obj
    if (typeof obj.context.route?.action === "function") {
      obj.response = obj.context.route.action(obj.context)
    }
    this.options.onResolve?.(obj)
    return obj
  }

  /**
   * Common tread for resolve and resolveSync
   * @param pathnameOrObject
   * @private
   */
  #resolver(pathnameOrObject: PathnameOrObject) {
    // undefined if the route name doesn't exist
    const pathname =
      typeof pathnameOrObject === "string"
        ? pathnameOrObject
        : this.createUrl({ name: pathnameOrObject?.name, params: pathnameOrObject?.params })
    // match route
    const routeContext = pathname === undefined ? undefined : this.matchRoute(pathname)
    // error
    if (!routeContext) {
      this.#log(`No matching route found with pathname ${pathnameOrObject}`, this.routes)
      this.options.onError?.({ pathname, input: pathnameOrObject })
      return { response: undefined, context: undefined }
    }
    // save current context
    this.currentContext = routeContext
    this.#log("routeContext", routeContext)
    // resolve
    return { response: undefined, context: routeContext }
  }

  public dispose(): void {
    this.currentContext = null
    this.options.onDispose?.()
  }

  /**
   * Takes pathname a return matching route object
   */
  public matchRoute(
    pathname: string,
    base = this.options.base,
    routes = this.routes
  ): RouteContext | undefined {
    const next = (pathname, base, routes, parent): RouteContext | undefined => {
      for (let route of routes) {
        const fPath = normalizePath(base + route.path)
        const [isMatch, params, query, hash] = this.matcher(fPath, pathname)
        this.#log(`'${fPath}' match with '${pathname}'?`, isMatch)

        let relativePathname: string | undefined
        try {
          relativePathname = this.compilePath(route.path)(params)
        } catch {}

        const ctx = {
          pathname,
          params,
          query,
          hash,
          route,
          base,
          parent,
          relativePathname,
        }

        if (isMatch) {
          return ctx
        } else if (route.children) {
          const childResult = next(pathname, fPath, route.children, ctx)
          if (childResult) return childResult
        }
      }
    }
    const result = next(pathname, base, routes, null)
    if (result) return result
  }

  /**
   * Create URL
   * ex:
   *  createUrl({ name: "home" }) => "/"
   *  createUrl({ name: "user", params: { id: "1" } }) => "/user/1"
   */
  public createUrl({ name, params = {} }: { name: string; params?: RouteParams }): string {
    const next = (name, params, routes, curBase): string => {
      for (let route of routes) {
        const compiledPath = normalizePath(this.compilePath(curBase + route.path)(params))
        if (route.name === name) {
          return compiledPath
        } else if (route.children?.length > 0) {
          const match = next(name, params, route.children, compiledPath)
          if (match) return match
        }
      }
    }
    return next(name, params, this.routes, this.options.base)
  }

  #log(...rest: any[]): void {
    log(this.options?.id || "", ...rest)
  }
}
