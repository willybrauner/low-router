import { LowRouter, RouteContext } from "@wbe/low-router"
import { composeUrlByRouteName } from "./composeUrlByRouteName"

/**
 * The root context matching a location, & its url (static props cache key)
 */
export function matchRootContext(
  router: LowRouter,
  location: string,
): { context: RouteContext; url: string } | undefined {
  let context = router.matchRoute(location)
  if (!context) return
  // Select parent context if exist recursively
  while (context.parent) context = context.parent
  // Save the props of the route before any merge
  context.route._props = context.route._props || context.route.props || {}
  // the matcher will match even if the URL ends with a slash
  return { context, url: composeUrlByRouteName(context.route?.name, context.params) }
}
