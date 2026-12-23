import { normalizePath, PathnameOrObject } from "@wbe/low-router"
import { ROUTERS } from "../components/Router"
import { addLocaleToUrl } from "../helpers/addLocaleToUrl"
import { addQueryToUrl } from "../helpers/addQueryToUrl"
import { joinPaths } from "../helpers/joinPaths"
import { composeUrlByRouteName } from "./composeUrlByRouteName"

/**
 * Url of the `to` param of Link, setLocation & prefetch
 */
export function composeUrl(to: PathnameOrObject, i18n = ROUTERS.i18n, base = ROUTERS.base): string {
  if (typeof to === "string") return normalizePath(joinPaths([base, addLocaleToUrl(to)]))

  const url = composeUrlByRouteName(to.name, { code: i18n?.currentLocale?.code, ...to.params })
  if (!url) return
  const hash = to.hash ? `#${encodeURI(to.hash.replace(/^#/, ""))}` : ""
  return addQueryToUrl(url, to.query) + hash
}
