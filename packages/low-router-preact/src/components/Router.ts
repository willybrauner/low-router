import { LowRouter, Route, RouterOptions, RouteContext, HistoryAPI } from "@wbe/low-router"
import { ComponentChildren } from "preact"
import { useRef, createContext, createElement, useEffect, useReducer } from "../preact-deps"

import debug from "@wbe/debug"
import { isServer } from "@wbe/utils"
import { useCache } from "../core/useCache"
import { safeMergeObjects } from "../helpers/safeMergeObjects"
import { I18n } from "../services/I18n"
import { InitialStaticProps } from "../core/getStaticPropsFromUrl"
import { preloadRouteComponent } from "../core/lazy"
import { requestStaticProps } from "../core/requestStaticProps"
import { matchRootContext } from "../core/matchRootContext"
import { addQueryToUrl } from "../helpers/addQueryToUrl"
import { joinPaths } from "../helpers/joinPaths"

// ------------------------------------------------------------------------------------------------- GLOBAL

export interface IRouterContext {
  prevContext: RouteContext
  currentContext: RouteContext
  router: LowRouter
  base: string
  routes: Route[]
  options: Partial<RouterOptions>
  history: HistoryAPI | any
  counter: number
  staticLocation: string
  i18n: I18n
}

export const RouterContext = createContext<IRouterContext>({
  prevContext: undefined,
  currentContext: undefined,
  router: undefined,
  base: undefined,
  routes: undefined,
  options: undefined,
  history: undefined,
  counter: 0,
  staticLocation: undefined,
  i18n: undefined,
})

interface IRouters {
  router: LowRouter
  base: string
  routes: Route[]
  history: any
  currentContext: RouteContext
  staticLocation: string
  initialStaticProps: InitialStaticProps
  staticPropsCache: Record<string, Record<string, any>>
  isFirstRoute: boolean
  routeCounter: number
  i18n: I18n
}

export let ROUTERS: IRouters = {
  router: undefined,
  base: undefined,
  routes: undefined,
  history: undefined,
  currentContext: undefined,
  staticLocation: undefined,
  initialStaticProps: undefined,
  staticPropsCache: {},
  isFirstRoute: true,
  routeCounter: 0,
  i18n: null,
}

const log = debug("low-router-preact:Router")
const IS_SERVER = isServer()
let ROUTE_ID = 0

// ------------------------------------------------------------------------------------------------- ROUTER

/**
 * LowReactRouter
 * A Single react/preact router instance
 *
 */
function LowReactRouter(props: {
  router: LowRouter
  children: ComponentChildren
  history?: HistoryAPI | any
  staticLocation?: string
  initialStaticProps?: InitialStaticProps
  i18n?: I18n
}) {
  const id = props.router.options.id
  const IS_ROOT_ROUTER = !!props.staticLocation || !!props.history

  // reset store values is root-router
  const first = useRef(true)
  if (IS_ROOT_ROUTER && first.current) {
    first.current = false
    ROUTERS = {
      router: props.router,
      base: props.router.options.base,
      routes: props.router.routes,
      history: props.history,
      currentContext: undefined,
      staticLocation: props.staticLocation,
      initialStaticProps: props.initialStaticProps,
      staticPropsCache: {},
      isFirstRoute: true,
      routeCounter: 0,
      i18n: props.i18n,
    }
  }

  const _prevCtx = useRef<RouteContext>(null)
  const _lastNavigation = useRef(0)

  /**
   * The root context matching a location, & its url
   * Saves the props of the route before any merge (if not already saved)
   */
  const matchLocation = (location: {
    pathname: string
    search: string
    hash: string
  }): { context: RouteContext; url: string } | undefined =>
    matchRootContext(props.router, joinPaths([location.pathname, location.search, location.hash]))

  /**
   * Merge the initial static props of an url in the context props, & cache them.
   * Stored on the context, not on the shared route object: contexts of a same route
   * would otherwise all read the last navigation's props.
   */
  const assignInitialStaticProps = (context: RouteContext, url: string): void => {
    context.props = safeMergeObjects(context.route.props, ROUTERS.initialStaticProps?.[url])
    useCache(ROUTERS.staticPropsCache, id).set(addQueryToUrl(url, context.query), context.props)
  }

  /**
   * CLIENT SIDE (first render)
   * Resolve the first context synchronously as the server does, so the first render (hydration)
   * matches the server markup. Only if its props don't need an async request.
   * handleHistory will then skip this same route in the client side effect.
   */
  const getFirstContextSync = (): RouteContext => {
    const match = matchLocation(window.location)
    if (!match) return null
    const { context, url } = match
    if (ROUTERS.initialStaticProps?.[url]) assignInitialStaticProps(context, url)
    // its props need an async request: resolved by the client side effect
    else if (context.route.getStaticProps) return null
    context.routeId = ROUTE_ID++
    return (ROUTERS.currentContext = _prevCtx.current = context)
  }

  /**
   * Global reducer to store current and previous context
   */
  const [state, dispatch] = useReducer(
    (
      state: { prevContext: RouteContext; currentContext: RouteContext; counter: number },
      action: { type: "update" | "refresh"; currentContext?: RouteContext },
    ) => {
      switch (action.type) {
        case "update":
          return {
            prevContext: state.currentContext,
            currentContext: action.currentContext,
            counter: state.counter + 1,
          }
        // same page, its query or hash changed
        case "refresh":
          return { ...state, currentContext: action.currentContext }
      }
    },
    {
      prevContext: null,
      currentContext: null,
      counter: 0,
    },
    (initialState) => {
      const currentContext = !IS_SERVER && IS_ROOT_ROUTER ? getFirstContextSync() : null
      return currentContext ? { ...initialState, currentContext, counter: 1 } : initialState
    },
  )

  /**
   * Router instance dispose
   */
  useEffect(() => {
    return () => props.router?.dispose()
  }, [])

  /**
   * Handle history
   */
  const handleHistory = async ({ location }): Promise<void> => {
    const navigation = ++_lastNavigation.current
    // Update counters
    if (IS_ROOT_ROUTER) {
      ROUTERS.routeCounter++
      ROUTERS.isFirstRoute = ROUTERS.routeCounter === 1
    }

    // Get matching root context
    const match = matchLocation(location)
    if (!match) {
      log(id, "no context found, return.")
      return
    }
    const { context, url } = match
    log(id, "context", context)

    // check if this is the same route 'relative pathname', and if true, return
    // This step allows to avoid the rerender of parent router instances if we visit a nested route
    const prevCtx = _prevCtx.current
    const isSamePage = prevCtx?.relativePathname === context.relativePathname
    const isSameQuery =
      isSamePage && addQueryToUrl("", prevCtx.query) === addQueryToUrl("", context.query)
    if (isSameQuery && prevCtx.hash === context.hash) {
      log(id, "Same relativePathname, query & hash, return.")
      return
    }

    // Request get static props
    // update the context props with saved route._props
    // cache the request
    const _requestAndCacheStaticProps = async (
      context: RouteContext,
      url: string,
    ): Promise<void> => {
      // the code of the route component loads in parallel
      preloadRouteComponent(context)
      try {
        // the request in flight if a prefetch started it, cached once resolved
        const request = await requestStaticProps(context, url)
        context.props = safeMergeObjects(context.route._props, request)
      } catch (e) {
        console.error(id, "requestStaticProps failed", e)
      }
    }

    // SERVER (first route)
    if (IS_SERVER) {
      if (ROUTERS.initialStaticProps) {
        // log(id, "[firstRoute | isServer] assign initialStaticProps to context.props & set cache")
        assignInitialStaticProps(context, url)
      }
    }
    // CLIENT > FIRST ROUTE, with the static props rendered by the server
    else if (!prevCtx && ROUTERS.isFirstRoute && ROUTERS.initialStaticProps?.[url]) {
      assignInitialStaticProps(context, url)
    }
    // CLIENT > only the hash changed
    else if (isSameQuery) {
      context.props = prevCtx.props
    }
    // CLIENT > static props from the cache, the request started by a prefetch, or a new request
    else if (context.route.getStaticProps) {
      await _requestAndCacheStaticProps(context, url)
      // a newer navigation started during the request
      if (navigation !== _lastNavigation.current) return
    }

    // add route id to context & dispatch to the router context
    // the same page keeps its id: it stays mounted
    context.routeId = isSamePage ? prevCtx.routeId : ROUTE_ID++
    dispatch({ type: isSamePage ? "refresh" : "update", currentContext: context })
    ROUTERS.currentContext = context
    _prevCtx.current = context
  }

  /**
   * SERVER SIDE
   * Static location will dispatch route once on server side
   * Need to memo witch has no persistent state across different requests on the server
   */
  const firstHandleHistory = useRef(true)
  if (IS_SERVER && ROUTERS.staticLocation && firstHandleHistory.current) {
    firstHandleHistory.current = false
    const { pathname, search } = new URL(`https://a${ROUTERS.staticLocation}`)
    handleHistory({ location: { pathname, search } })
  }

  /**
   * CLIENT SIDE
   * handle the history on first render & on history change
   */
  useEffect(() => {
    handleHistory({ location: window.location })
    return ROUTERS.history?.listen(handleHistory)
  }, [])

  return createElement(RouterContext.Provider, {
    children: props.children,
    value: {
      router: props.router,
      base: props.router.options.base,
      routes: props.router.routes,
      options: props.router.options,
      history: ROUTERS.history,
      prevContext: state.prevContext,
      currentContext: state.currentContext,
      counter: state.counter,
      staticLocation: ROUTERS.staticLocation,
      i18n: ROUTERS.i18n,
    },
  })
}

export { LowReactRouter as Router }
