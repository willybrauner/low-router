import { RouteContext } from "@wbe/low-router"
import { ROUTERS } from "../components/Router"
import { addQueryToUrl } from "../helpers/addQueryToUrl"
import { useCache } from "./useCache"

// getStaticProps requests in flight, by url: a navigation reuses the one started by a prefetch
const PENDING = new Map<string, Promise<any>>()

/**
 * Static props of an url & its query: from the cache, the request in flight, or a new request (cached)
 */
export function requestStaticProps(context: RouteContext, path: string): Promise<any> {
  const url = addQueryToUrl(path, context.query)
  const cache = useCache(ROUTERS.staticPropsCache, "requestStaticProps")
  const cached = cache.get(url)
  if (cached) return Promise.resolve(cached)
  let request = PENDING.get(url)
  if (!request) {
    // a promise even if getStaticProps returns a value or throws synchronously
    request = new Promise((resolve) =>
      resolve(context.route.getStaticProps(context, ROUTERS.i18n?.currentLocale)),
    )
      .then((data) => {
        cache.set(url, data)
        return data
      })
      .finally(() => PENDING.delete(url))
    PENDING.set(url, request)
  }
  return request
}

/**
 * Empty the static props cache: the next navigations call getStaticProps again
 */
export function clearStaticPropsCache(): void {
  // a new object: a request in flight still writes in the old one
  ROUTERS.staticPropsCache = {}
  PENDING.clear()
}
