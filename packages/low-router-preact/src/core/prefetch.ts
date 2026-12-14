import { normalizePath, RouteParams } from "@wbe/low-router"
import { isServer } from "@wbe/utils"
import debug from "@wbe/debug"
import { ROUTERS } from "../components/Router"
import { composeUrlByRouteName } from "./composeUrlByRouteName"
import { matchRootContext } from "./matchRootContext"
import { preloadRouteComponent } from "./lazy"
import { requestStaticProps } from "./requestStaticProps"
import { joinPaths } from "../helpers/joinPaths"
import { addLocaleToUrl } from "../helpers/addLocaleToUrl"

const log = debug("low-router-preact:prefetch")

/**
 * Prefetch a location: the code of its route component & its static props
 * Accepts the same `to` as Link & setLocation. Called by Link on pointer enter & focus
 */
export function prefetch(to: string | { name: string; params?: RouteParams }): void {
  if (isServer() || !ROUTERS.router) return
  const url =
    typeof to === "string"
      ? normalizePath(joinPaths([ROUTERS.base, addLocaleToUrl(to)]))
      : composeUrlByRouteName(to.name, { code: ROUTERS.i18n?.currentLocale?.code, ...to.params })
  const match = matchRootContext(ROUTERS.router, url)
  if (!match) return
  const { context } = match
  preloadRouteComponent(context)
  if (!context.route.getStaticProps) return
  requestStaticProps(context, match.url).catch((e) => log("prefetch failed", match.url, e))
}
