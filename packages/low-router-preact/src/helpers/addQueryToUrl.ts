/**
 * Add a query to an url, undefined values are ignored
 *
 * ex
 * addQueryToUrl("/work", { page: "2", tag: undefined })  // "/work?page=2"
 * addQueryToUrl("/work", {})                             // "/work"
 */
export function addQueryToUrl(url: string, query: Record<string, string | undefined> = {}): string {
  const definedQuery = Object.entries(query).filter(([, value]) => value != null)
  const search = new URLSearchParams(definedQuery).toString()
  return search ? `${url}?${search}` : url
}
