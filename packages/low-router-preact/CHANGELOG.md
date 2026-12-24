# @wbe/low-router-preact

## 0.17.0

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

## 0.16.0

### Minor Changes

- 5e7e53f: Add `clearStaticPropsCache`, to call `getStaticProps` again on the next navigations

  ```ts
  await login()
  clearStaticPropsCache()
  ```

  The current page keeps its props.

## 0.15.0

### Minor Changes

- a4a039f: Support the query and the hash in navigations

  ```tsx
  <Link to={{ name: "blog", query: { tab: "bar" }, hash: "top" }} />
  ```

  - `Link`, `setLocation` and `prefetch` accept `query` and `hash`
  - When only the query or the hash changes, the page gets the new `query` and `hash` without transition. It kept the old ones before
  - The `getStaticProps` cache takes the query into account: `/search?q=b` no longer shows the data of `/search?q=a`
  - A slow `getStaticProps` no longer replaces the page of a more recent navigation
  - `Link` keeps its `active` class when the page gets a query or a hash, and gets it on a path with accents

## 0.14.2

### Patch Changes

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

## 0.14.1

### Patch Changes

- 73aca5a: Build with tsdown instead of tsup, and bump all dependencies

  tsup can't emit the type declarations with TypeScript 7. The public API doesn't change.

## 0.14.0

### Minor Changes

- cc4db67: Support Preact 11, Preact 10 is still supported

  The `preact` peer dependency is now `^10.29.0 || ^11.0.0`. Existing route components using `forwardRef` work with both versions, without change. With Preact 11, a route component can also receive `ref` as a prop:

      function HomePage(props: { ref?: Ref<RouteRef> }) {
        useImperativeHandle(props.ref, () => ({ root, playIn, playOut }), [])
      }

  The `RouteRef` type is now exported, and its `name` is optional.

  With Preact 11 and SSR, use `preact-render-to-string` 6.8.2 or later.

  **With Preact 11**, the Stack doesn't run the transition to a route component that exposes no ref: the previous page stays mounted. Expose a ref on each route component.

## 0.13.0

### Minor Changes

- 869322f: Store the static props on the route context instead of the shared route object

  Contexts matching the same route (ex: a catch-all `/:path*`) share the same `route` object. The Router used to write the merged static props on `route.props` before dispatching the navigation, so every mounted context read the last navigation's props: during a transition, the outgoing page re-rendered with the incoming page's data.

  The merged props are now assigned to `context.props`, and the Stack reads `context.props ?? context.route.props`. Each context keeps the props of its own navigation, even while two pages of the same route are mounted:

      before: context A -> route(props: A) <- overwritten by navigation B -> route(props: B)
              A and B read the same route.props: both render B

      after:  context A -> props: A -> route(_props) <- shared, never written
              context B -> props: B ->    ^
              A and B read their own props: each renders its own data

  **Behavior change**: `route.props` is no longer written by the Router. Code reading `context.route.props` outside the Stack to get the navigation props now reads the route definition props (often `undefined`). Read `context.props` instead. The Stack falls back on `route.props`, so routes without `getStaticProps` render as before.

## 0.12.1

### Patch Changes

- 540e8a8: `lazy`: render a preloaded component without suspending

  Once `preload()` has resolved, the component renders synchronously instead of suspending for a microtask. A lazy page hydrated after `preload()` keeps its server DOM, nested lazy components included (ex: a lazy page rendering a lazy content).

## 0.12.0

### Minor Changes

- 2b9b9f3: Prefetch routes before the navigation
  - `prefetch(to)` loads the code of the route component and its `getStaticProps`, cached by url. It accepts the same `to` as `Link` & `setLocation`.
  - `Link` prefetches on pointer enter (touch too) & focus, `prefetch={false}` to opt out.
  - `lazy(loader)`: a `preact/compat` lazy exposing its loader as `preload`, used to load the route component code.
  - On navigation, the route component code loads in parallel of `getStaticProps`, and a request started by a prefetch is reused instead of sent again.
  - Fix: a navigation served by the static props cache no longer keeps the props of the previous page of the same route.

  **Behavior change**: `Link` now calls `getStaticProps` (and the route `action`) on pointer enter & focus, before any click. A `getStaticProps` reading a global state at navigation time (`window.location`, a store) now reads it on hover, and its result is cached. Set `prefetch={false}` on a `Link` to keep the previous behavior.

## 0.11.4

### Patch Changes

- 7113122: Resolve the first route synchronously on client first render (hydration)

  On the server, the root Router resolves the first route during render, but on the client `currentContext` was only set in an effect. Components reading `currentContext` rendered another markup on the first client render than on the server (hydration mismatch).

  The root Router now resolves the first route synchronously on client first render when its props are already known (`initialStaticProps` available for this url, or no `getStaticProps`). Otherwise, the first route is still resolved in the client side effect.

- 7113122: Stack: render the first route from the client first render (hydration)

  On the client, the Stack started with no route and added the first one in an effect. The first render of the hydration was an empty Stack: preact dropped the page rendered by the server, then created it again from scratch (its DOM rebuilt, its images downloaded at once whatever their `loading="lazy"`).

  With the first route resolved by the root Router on its first render, the Stack now renders it from its first render too: the hydration keeps the server markup, and the route plays in as before. When the first route can't be resolved synchronously (async `getStaticProps` without `initialStaticProps`), the Stack still adds it in the client side effect.

## 0.11.3

### Patch Changes

- bddb05a: Update the repository
  - Bump all dependencies
  - Remove turbo
  - Update examples

## 0.11.2

### Patch Changes

- 7ba2232: Fix sub-router playout transitions

  When navigating to a parent route handled by a sub-router (no action), the Stack component fell into the "lazy" branch waiting for a ref that would never attach, since no component is rendered. This blocked the previous route's playout animation indefinitely.

  The fix detects routes without an action and runs the transition immediately with null, allowing the previous route to properly play out.

## 0.11.1

### Patch Changes

- 21bb6d0: Try catch compilePath to avoid errors
- Updated dependencies [21bb6d0]
  - @wbe/low-router@0.10.1

## 0.11.0

### Minor Changes

- f8f4c76: Add suspense API support to be able to load lazy routes

  ```ts
  import { lazy } from "preact/compat"

  const routes = [
    {
      name: "home",
      path: "/",
      action: () => lazy(() => import("./Home")),
    },
    {
      name: "about",
      path: "/about",
      action: () => lazy(() => import("./About")),
    },
  ]
  ```

  Others changes:
  - Add Stack `as` props
  - Add Stack `className` props
  - Breaking change: Remove the "Stack" string className from the root of `Stack` component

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

### Patch Changes

- Updated dependencies [50c1e3e]
  - @wbe/low-router@0.10.0

## 0.9.1

### Patch Changes

- 0569d55: Avoid multiple rerenders on the Stack transition function when the route change.

## 0.9.0

### Minor Changes

- ae073fc: Remove memo wrapper on Router component

## 0.8.0

### Minor Changes

- 90935b1: Patch missing route props on \_props copy

  reference to #56

  In case the route didn't had a specific props object, `_props` was `undefined`, and last `route.props` of the same route was registered in `route._props` object. To avoid this behavior, we set an empty object on `props.route` if no props exist on the initial route object.

## 0.7.0

### Minor Changes

- dc02cc3: Bump all deps

## 0.6.0

### Minor Changes

- 865c942: Improve getStaticProps in case we request the same route object differently on server & client.

## 0.5.0

### Minor Changes

- ec4a034: `getStaticProps` params returns `RouteContext` instead route `props` (#54)

  before:

  ```ts
    {
      path: "/",
      getStaticProps: async (props, locale) => {}
    }

  ```

  after:

  ```ts
    {
      path: "/",
      getStaticProps: async (context, locale) => {}
    }

  ```

## 0.4.0

### Minor Changes

- cfb9bf4: Allow augmented Route & RouteContext interfaces

## 0.3.0

### Minor Changes

- 193e647: Prevent hash pathname on server to avoid '/undefined' as matching route

## 0.2.0

### Minor Changes

- cd68512: Internalize preact dependencies in bundle

## 0.1.0

### Minor Changes

- 4e31d18: Low router preact wrapper first release.

  ## Usage example

  (check the readme for more information)

  main.tsx:

  ```tsx
  import { render } from "preact"
  import { createBrowserHistory } from "@wbe/wbe-router"
  import { Router } from "@wbe/low-router-preact"

  // Prepare the routes list
  const routes = [
    {
      name: "home",
      path: "/",
      action: () => Home,
    },
    {
      name: "about",
      path: "/about",
      action: () => About,
    },
  ]

  // Pass the routes list as LowRouter param
  const router = new LowRouter(routes)

  // Prepare a browser history
  const history = createBrowserHistory()

  // Render the app wrapped by the Router
  render(
    <Router router={router} history={history}>
      <App />
    </Router>,
    document.getElementById("root"),
  )
  ```

  App.tsx

  ```tsx
  import { Link, Stack } from "@wbe/low-router-preact"

  export default function App() {
    return (
      <div>
        <nav>
          <Link to={{ name: "home" }}>{"home"}</Link>
          <Link to={{ name: "about" }}>{"about"}</Link>
        </nav>
        {/* Render current route here */}
        <Stack />
      </div>
    )
  }
  ```

  Home.tsx

  ```tsx
  import { useRef, useImperativeHandle } from "preact/hooks"

  const Home = (props, ref) => {
    const rootRef = useRef(null)

    // Each route need to attached name, DOM root, playIn & playOut to the forwarded ref.
    // The Stack use this forwarded ref in order to control the component.
    useImperativeHandle(
      ref,
      () => ({
        name: "Home",
        root: rootRef.current,
        playIn: () => customPlayIn(rootRef.current),
        playOut: () => customPlayOut(rootRef.current),
      }),
      [],
    )
    return <div ref={rootRef}>Hello home!</div>
  }

  export default forwardRef(Home)
  ```
