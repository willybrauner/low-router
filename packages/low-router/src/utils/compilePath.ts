import { RouteParams } from "../types"

export type CompilePath = (path: string) => (params: RouteParams) => string

// a repeated param (+ or *) contains several segments, its slashes are kept
const encodeParam = (value: string, modifier: string): string =>
  modifier === "+" || modifier === "*"
    ? String(value).split("/").map(encodeURIComponent).join("/")
    : encodeURIComponent(value)

/**
 * Compile path
 * Naive implementation of "compile" path-to-regexp function
 *
 * ex:
 *  compilePath("/foo/:id", {id: "bar"}) -> /foo/bar
 *  compilePath("/foo/:id?", {id: "bar"}) -> /foo/bar
 *  compilePath("/foo?param=one", {id: "bar"}) -> /foo?param=one
 *  compilePath("/foo/:id", {id: "a/b"}) -> /foo/a%2Fb
 *  compilePath("/foo/:id*", {id: "a/b"}) -> /foo/a/b
 * @param path
 */

export const compilePath: CompilePath = (path) => {
  return (params) => {
    const [pathWithoutHash, hash] = path.split("#")
    const query = /\?(?!\/).+$/.exec(pathWithoutHash)?.[0]
    const pathWithoutQuery = pathWithoutHash.replace(query, "")
    const s = pathWithoutQuery
      .replace(/:([A-Za-z0-9_]+)([?+*]?)/g, (_, key, modifier) =>
        encodeParam(params?.[key] ?? "", modifier),
      )
      .replace(/(\/)+/g, "/")
    return (
      (s.endsWith("/") && s !== "/" ? s.slice(0, -1) : s) +
      (query ? `${query}` : "") +
      (hash ? `#${hash}` : "")
    )
  }
}
