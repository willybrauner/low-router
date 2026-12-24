import { PathnameOrObject } from "@wbe/low-router"
import { isServer } from "@wbe/utils"
import debug from "@wbe/debug"
import { ROUTERS } from "../components/Router"
import { composeUrl } from "./composeUrl"
import { matchRootContext } from "./matchRootContext"
import { preloadRouteComponent } from "./lazy"
import { requestStaticProps } from "./requestStaticProps"

const log = debug("low-router-preact:prefetch")

/**
 * Prefetch a location: the code of its route component & its static props
 * Accepts the same `to` as Link & setLocation. Called by Link on pointer enter & focus
 */
export function prefetch(to: PathnameOrObject): void {
  if (isServer() || !ROUTERS.router) return
  const match = matchRootContext(ROUTERS.router, composeUrl(to))
  if (!match) return
  const { context } = match
  preloadRouteComponent(context)
  if (!context.route.getStaticProps) return
  requestStaticProps(context, match.url).catch((e) => log("prefetch failed", match.url, e))
}
