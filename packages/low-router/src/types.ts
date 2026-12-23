import { Matcher } from "./utils/createMatcher"
import { CompilePath } from "./utils/compilePath"

export type RouteParams = { [paramName: string]: string }
export type QueryParams = { [paramName: string]: string }
export type Hash = string
export type RouteProps = Record<string, any>
export type PathnameOrObject =
  string | { name: string; params?: RouteParams; query?: Partial<QueryParams>; hash?: Hash }

export interface RouteContext {
  // raw url given to the router, with its query and hash
  pathname: string
  params: RouteParams
  query: QueryParams
  hash: Hash
  base: string
  route: Route
  parent: RouteContext | null
  relativePathname: string
}

export interface Resolve {
  response: any
  context: RouteContext
}

// context is undefined if no route matches
export type ResolveResult = Resolve | { response: undefined; context: undefined }

export interface Route {
  path: string
  name?: string
  props?: RouteProps
  children?: Route[] | null | undefined
  action?: (context?: RouteContext) => any
}

export interface RouterOptions {
  base: string
  onInit: () => void
  onResolve: ({ response, context }: Resolve) => void
  onDispose: () => void
  onError: (info: { pathname?: string; input: PathnameOrObject }) => void
  matcher: Matcher
  compilePath: CompilePath
  id?: number | string
}
