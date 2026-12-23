import { PathnameOrObject } from "@wbe/low-router"
import { ROUTERS } from "../components/Router"
import { composeUrl } from "./composeUrl"

export function setLocation(
  to: PathnameOrObject,
  i18n = ROUTERS.i18n,
  base = ROUTERS.base,
  history = ROUTERS.history
): void {
  history?.push(composeUrl(to, i18n, base))
}
