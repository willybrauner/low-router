import { normalizePath, PathnameOrObject } from "@wbe/low-router"
import { ROUTERS } from "../components/Router"
import { addLocaleToUrl } from "../helpers/addLocaleToUrl"
import { joinPaths } from "../helpers/joinPaths"
import { composeUrlByRouteName } from "./composeUrlByRouteName"

/**
 * Url of the `to` param of Link, setLocation & prefetch
 */
export function composeUrl(to: PathnameOrObject, i18n = ROUTERS.i18n, base = ROUTERS.base): string {
  if (typeof to === "string") return normalizePath(joinPaths([base, addLocaleToUrl(to)]))

  const url = composeUrlByRouteName(to.name, { code: i18n?.currentLocale?.code, ...to.params })
  if (!url) return
  const definedQuery = Object.entries(to.query ?? {}).filter(([, value]) => value != null)
  const search = new URLSearchParams(definedQuery).toString()
  return (
    url + (search ? `?${search}` : "") + (to.hash ? `#${encodeURI(to.hash.replace(/^#/, ""))}` : "")
  )
}
