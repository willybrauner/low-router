# @wbe/low-router

## 0.12.0

### Minor Changes

- b8a6aa6: Check the route names with TypeScript, once the app declares them

  ```ts
  declare module "@wbe/low-router" {
    interface Register {
      routeName: EPages // or RouteNames<typeof routes>
    }
  }

  router.createUrl({ name: "nope" }) // type error
  ```

  `Link`, `setLocation`, `prefetch` and `useCreateRouter` are checked too. Without this declaration, a name is still any `string`.

## 0.11.0

### Minor Changes

- 21b3bf9: Add `query` and `hash` to `createUrl`, `resolve` and `resolveSync`

  ```js
  router.createUrl({ name: "search", query: { q: "foo" }, hash: "top" }) // "/search?q=foo#top"
  ```

  `params` is now optional in `resolve({ name })`, as documented.

- e034209: Encode the route params in the urls, and decode them in the context

  ```js
  router.createUrl({ name: "user", params: { id: "a/b" } }) // "/user/a%2Fb", was "/user/a/b"
  router.resolveSync("/user/John%20Doe").context.params.id // "John Doe", was "John%20Doe"
  ```

  - Paths with accents, like `/été`, match after a refresh too
  - `createUrl` works with the `compile` function of path-to-regexp

  **Breaking change**: don't encode or decode the params yourself anymore. `context.hash` is decoded too.

- 74019c1: Fix what happens when `resolve` or `resolveSync` doesn't match any route. First chunk of the work started in #81.

  ## breaking change
  - `onResolve` is no longer called when no route matches, only `onError` is
  - `resolve` no longer rejects when no route matches: check that `context` is defined instead
  - `resolve` and `resolveSync` return a `context` typed as possibly `undefined`

  **Before**

  - `resolve("/unknown")` called `onError`, then rejected with `TypeError: Cannot read properties of undefined (reading 'route')`
  - `resolve({ name: "unknown" })` and `resolveSync({ name: "unknown" })` threw a `TypeError` without calling `onError`
  - `resolveSync("/unknown")` called `onResolve` with an undefined `context`, right after `onError`
  - `onError` received no argument, while the README documented `(context, error)`

  **After**

  - Both methods return `{ response: undefined, context: undefined }`
  - Only `onError` is called, with `{ pathname, input }`. `pathname` is undefined if the route name doesn't exist
  - `getStaticPropsFromUrl` (low-router-preact) checks the context: it relied on the rejection to stop, and would have thrown on an unknown url

- 1e65962: Fix the location given by `createBrowserHistory` after a `push`

  ## breaking change
  - `location.pathname` no longer contains the search and the hash: use `location.pathname + location.search + location.hash` to resolve the full url
  - Pushing the current url replaces the history entry instead of adding one, the action is `REPLACE`

  **Before**

  - `push("/search?q=foo")` gave `pathname: "/search?q=foo"` and `search: "?q=foo"`: joining them, as low-router-preact does, gave `q = "foo?q=foo"`
  - `push("?page=2")` gave `pathname: "?page=2"`, which doesn't match any route
  - Clicking 3 times on the link of the current page added 3 entries to the history

  **After**

  - `push` gives the same location as `popstate`
  - Clicking on the link of the current page doesn't add any entry, like a native link

## 0.10.3

### Patch Changes

- 73aca5a: Build with tsdown instead of tsup, and bump all dependencies

  tsup can't emit the type declarations with TypeScript 7. The public API doesn't change.

## 0.10.2

### Patch Changes

- bddb05a: Update the repository
  - Bump all dependencies
  - Remove turbo
  - Update examples

## 0.10.1

### Patch Changes

- 21bb6d0: Try catch compilePath to avoid errors

## 0.10.0

### Minor Changes

- 50c1e3e: Add compilePath as constructor option
  - Make `compilePath` configurable via `RouterOptions`, following the same pattern as `matcher`
  - Align internal `compilePath` regex with `pathToRegexp` to support all param modifiers (`?`, `+`, `*`)
  - Export `CompilePath` type for custom implementations
  - Fix the path-to-regexp example

  ## Usage

  Swap the built-in compile function with any lib that shares the same signature:

  ```ts
  import { compile } from "path-to-regexp"

  const router = new LowRouter(routes, {
    matcher: customMatcher,
    compilePath: compile,
  })
  ```

  Catch-all / 404 route:

  ```ts
  const routes = [
    { path: "/home", name: "home" },
    { path: "/:path*", name: "notFound" },
  ]

  router.matchRoute("/unknown")
  // → { params: { path: "unknown" }, route: { name: "notFound" } }
  ```

## 0.9.0

### Minor Changes

- 8529535: Matcher returns params even if not matching

  ```ts
  const path = "/base/:lang/a-propos/bar"
  const matcher = createMatcher()
  ```

  before:

  ```ts
  expect(matcher(path, "/base/fr/a-propos/bar/b")).toEqual([false, null, null, null])
  ```

  after:

  ```ts
  expect(matcher(path, "/base/fr/a-propos/bar/b")).toEqual([false, { lang: "fr" }, {}, null])
  ```

- 7018e00: nomalize path

  Create normalize path helper to get a formatted and constant path format.

  ```ts
  path
    // remove multiples slashes
    ?.replace(/(https?:\/\/)|(\/)+/g, "$1$2")
    // remove trailing slash
    .replace(/\/$/, "") ||
    // add trailing slash if path is empty
    "/"
  ```

  `normalizePath(path) => string` is available : `import { normalizePath } from "@wbe/low-router`

## 0.8.1

### Patch Changes

- 2abc0f7: export compilePath

  Add missing `compilePath` export in `index.ts`

## 0.8.0

### Minor Changes

- e5eca20: extract compile path function

  before:

  ```ts
  LowRouter.compilePath(path)(params)
  ```

  after:

  ```ts
  compilePath(path)(params)
  ```

  - compile base if it contains params in createUrl

- 71279f3: extract compilePath static method as external function

## 0.7.0

### Minor Changes

- 1cd1608: change local browserHistory listener params to object

  Goal is to feat with the [remix history lib](https://github.com/remix-run/history/blob/dev/docs/api-reference.md#createbrowserhistory) api in order to switch to it easily, if needed.

  before:

  ```ts
  history.listen((location, action) => {})
  ```

  after:

  ```ts
  history.listen(({ location, action }) => {})
  ```

- 74f5122: Cleanup type generics

### Patch Changes

- b2efc1d: expose options

  `options` are now a public value, in order to get them from the instance.

  ```ts
  const router = new LowRouter(routes, options)
  console.log(router.options) // {...}
  ```

## 0.6.0

### Minor Changes

- 358bae8: RouteContext returns relativePathname

  RouteContext returns `relativePathname`. It's the compiled path of current router instance.

  ```ts
  export interface RouteContext<A = any, C extends RouterContext = RouterContext> {
    pathname: string
    params: RouteParams
    query: QueryParams
    hash: Hash
    base: string
    route: Route<A, C>
    parent: RouteContext<A, C> | null
  + relativePathname: string
  }
  ```

## 0.5.0

### Minor Changes

- 5035b82: Externalize compile path as static method.

  ex:

  ```ts
  LowRouter.compilePath("/foo/:id")({ id: "bar" }) // "/zoo/bar"
  ```

## 0.4.0

### Minor Changes

- 4ce916c: Install [@wbe/debug](https://github.com/willybrauner/debug) dependency
  - browser debug:

    ```shell
    localStorage.debug = "low-router:*"
    ```

  - Node debug:

    ```shell
    DEBUG=low-router:*
    ```

## 0.3.0

### Minor Changes

- e02a7f3: Create resolveSync method

  Resolve a route synchronously. It returns response and context without promise.

  ```ts
  const { response, context } = router.resolveSync("/foo")
  ```

## 0.2.0

### Minor Changes

- c98cc80: ## breaking change: Improve `resolve` and `onResolve` params.

  `router.resolve()` and `onResolve()` option return now `{response, context}` object of the matching route.

  before:

  ```js
  router.resolve("/").then((res) => {
    // res: "Hello home!"
  })
  ```

  after:

  ```js
  router.resolve("/").then(({ response, context }) => {
    // response: "Hello home!"
    // context: RouteContext interface
  })
  ```

## 0.1.1

### Patch Changes

- 7b8d0d6: Rework types

## 0.1.0

### Minor Changes

- a6f0d1f: first release
