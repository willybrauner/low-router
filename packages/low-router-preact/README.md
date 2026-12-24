<h1 align="center" style="text-align:center">low-router preact</h1>
<p align="center">
<img alt="npm" src="https://img.shields.io/npm/v/@wbe/low-router-preact">
<img alt="npm bundle size" src="https://img.shields.io/bundlephobia/minzip/%40wbe%2Flow-router-preact">
<img alt="build" src="https://github.com/willybrauner/low-router/workflows/ci/badge.svg">
</p>
<p align="center">

`Low-router preact` is an High level and opinionated Preact router based on [low-router](https://github.com/willybrauner/low-router).
It supports out of the box, SSR routing, nested router instances, I18n and route transitions manager.

## Table of Contents

- [Installation](#installation)
- [Examples](#examples)
- [Usage](#usage)
- [Query and hash](#query-and-hash)
- [Nested Routes](#nested-routes)
- [i18n](#i18n)
  - [setup](#i18n-setup)
  - [API](#i18n-api)
- [SSR](#ssr)
- [Components](#components)
  - [Router](#router)
  - [Stack](#stack)
  - [Link](#link)
- [Hooks](#hooks)
  - [useRouter](#userouter)
  - [useCreateRouter](#usecreaterouter)
- [Utils](#utils)
  - [setLocation](#setlocation)
  - [prefetch](#prefetch)
  - [clearStaticPropsCache](#clearstaticpropscache)
- [Credits](#credits)

## Installation

```shell
npm i @wbe/low-router @wbe/low-router-preact
```

Works with Preact `^10.29.0` and `^11.0.0`. With Preact 11 and SSR, use `preact-render-to-string` 6.8.2 or later.

## Examples

Clone the repo, then run `pnpm i`, `pnpm build` and the command of the example:

- [ssr](https://github.com/willybrauner/low-router/tree/main/packages/low-router-preact/examples/example-preact-ssr): i18n, nested routes, lazy pages and transitions. `pnpm dev:example-preact-ssr`
- [ssr-static-props](https://github.com/willybrauner/low-router/tree/main/packages/low-router-preact/examples/example-preact-ssr-static-props): `getStaticProps`. `pnpm dev:example-preact-ssr-static-props`
- [ssr-prefetch](https://github.com/willybrauner/low-router/tree/main/packages/low-router-preact/examples/example-preact-ssr-prefetch): code and data loaded before the click. `pnpm dev:example-preact-ssr-prefetch`
- [ssr-query-hash](https://github.com/willybrauner/low-router/tree/main/packages/low-router-preact/examples/example-preact-ssr-query-hash): page updated by a new query or hash. `pnpm dev:example-preact-ssr-query-hash`

## Usage

To make it works, we need to:

- Create a routes list witch render a Route component depending on each path.
- Create a `LowRouter` instance & and a `browserHistory` give it as props to `<Router />` component.
- Add `<Stack />` in children of the Router instance.
- Expose a ref on each route component to make it handle by the Stack: with the `ref` prop (Preact 11) or `forwardRef` (Preact 10 and 11).

main.tsx:

```tsx
import { render } from "preact"
import { createBrowserHistory, LowRouter } from "@wbe/low-router"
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
  document.getElementById("root")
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

const Home = (props) => {
  const rootRef = useRef(null)

  // Each route need to attached name, DOM root, playIn & playOut to the ref.
  // The Stack use this ref in order to control the component.
  useImperativeHandle(
    props.ref,
    () => ({
      name: "Home",
      root: rootRef.current,
      playIn: () => customPlayIn(rootRef.current),
      playOut: () => customPlayOut(rootRef.current),
    }),
    []
  )
  return <div ref={rootRef}>Hello home!</div>
}

export default Home
```

In TypeScript, type the ref with `ref?: Ref<RouteRef>` in the page props (`RouteRef` is exported by `@wbe/low-router-preact`).

Preact 10 does not pass `ref` as a prop, wrap the component with `forwardRef`. It still works with Preact 11, so existing pages don't need to change:

```tsx
import { forwardRef } from "preact/compat"

const Home = (props, ref) => {
  // same content
}

export default forwardRef(Home)
```

With Preact 11, the Stack doesn't run the transition to a page that exposes no ref: the previous page stays mounted.

## Query and hash

A page receives `query` and `hash` as props, `useRouter().currentContext` has them too.
When only the query or the hash changes, the page stays mounted and gets the new props, without transition.
`getStaticProps` is called once by query.

```tsx
const Search = ({ query }) => (
  <Link to={{ name: "search", query: { page: "2" } }}>{`page ${query.page}`}</Link>
)
```

## Nested routes

`low-router` support nested routes, `low-router-preact` too!
Example of sub routing setup we will that be given to the LowRouter instance, like in the example above:

```tsx
// ...
const routes = [
  {
    name: "home",
    path: "/",
    action: () => Home,
  },
  {
    path: "/admin",
    name: "admin",
    action: () => Admin,
    children: [
      // this route is needed to render the parent component
      // without children routes in the nested router stack
      // it also possible to return a component on this root children root if needed
      {
        path: "/",
        name: "admin-nested-root-route",
      },
      {
        path: "/config",
        name: "config",
        action: () => Config,
      },
      {
        path: "/user/:id",
        name: "user",
        action: () => User,
      },
    ],
  },
]
```

Now we need to create a new `<Router/>` instance with its own `<Stack/>` component in order to render admin's children routes.

Admin.tsx

```tsx
import { useRef, useImperativeHandle } from "preact/hooks"

const Admin = (props) => {
  // ...

  const subRouter = useCreateRouter({ from: "admin", id: 2 })

  return (
    <div ref={rootRef}>
      Admin!
      <Router router={subRouter}>
        <div>
          <Link to={{ name: "config" }}>config</Link>
          <Link to={{ name: "user", params: { id: "1" } }}>user 1</Link>
          <Stack />
        </div>
      </Router>
    </div>
  )
}

export default Admin
```

## i18n

### i18n setup

`i18n` for "internationalisation", is a built-in class used to manage different locales with the router.
Basically, it allows to switch from a locale to another and translate a path segment.

main.tsx

```tsx
const routes = [
  // ...
  {
    name: "about",
    path: "/about",
    // translates path fragment as you want
    translations: { en: "/about", fr: "/a-propos" },
    action: () => About,
  },
]

// Shared app base for I18n and LowRouter
const base = "/"

// Prepare locales list & create i18n instance
const locales = [{ code: "en" }, { code: "fr" }]
const i18n = new I18n(locales, { base, defaultLocaleInUrl: false })

// before giving routes to the router instance, we need to patch them by adding
// :locale params to each first level routes
const patchedRoutes = i18n.addLocaleParamToRoutes(routes)

// then, create the router instance
const router = new LowRouter(patchedRoutes, { base })

render(
  <Router i18n={i18n} router={router} history={createBrowserHistory()}>
    <App />
  </Router>,
  document.getElementById("root")
)
```

App.tsx

```tsx
import { Link, Stack, useRouter } from "@wbe/low-router-preact"

export default function App() {
  // Retrieve i18n instance from useRouter hook
  // to update the locale, get the currentLocale etc.
  const { i18n } = useRouter()
  return (
    <div>
      <button onClick={() => i18n.setLocale("fr")}>fr</button>
      <button onClick={() => i18n.setLocale("en")}>en</button>
      // ...
    </div>
  )
}
```

### i18n API

#### constructor

The `I18n` class constructor takes an array of locales and an optional options object

```ts
type Locale<T = any> = {
  code: T | string
  name?: string
  default?: boolean
}

declare class I18n<T = any> {
  constructor(
    locales: Locale<T>[],
    options?: Partial<{
      base: string
      defaultLocaleInUrl: boolean
      staticLocation: string
    }>
  )
}
```

#### Methods

```ts
const i18n = new I18n(locales, {});

// Add Locale to Routes, Patch all first level routes with ":locale" param
i18n.addLocaleParamToRoutes(locale: string): void

// change the current locale
i18n.setLocale(locale: string): void

// Redirect to the default locale
i18n.redirectToDefaultLocale(): void

// Redirect to the browser locale
i18n.redirectToBrowserLocale(): void
```

## SSR

The server renders the page of the requested URL with its data, then the browser hydrates it.

### 1. Load the data of a page

`getStaticProps` returns the props of the page. The server calls it for the first page, the browser for the next ones.

```ts
export const routes = [
  { path: "/", name: "home", action: () => Home },
  {
    path: "/blog/:id",
    name: "blog",
    action: () => Blog,
    getStaticProps: async ({ params, query }, locale) => ({ post: await fetchPost(params.id) }),
  },
]
```

### 2. Render on the server

`url` is the path of the request with its query, ex: `/blog/foo?tab=bar`.

```tsx
import { renderToStringAsync } from "preact-render-to-string"
import { LowRouter } from "@wbe/low-router"
import { getStaticPropsFromUrl, Router } from "@wbe/low-router-preact"

export async function render(url: string): Promise<{ status: number; html: string }> {
  const router = new LowRouter(routes)
  const initialStaticProps = await getStaticPropsFromUrl(url, router)

  const app = await renderToStringAsync(
    <Router router={router} staticLocation={url} initialStaticProps={initialStaticProps}>
      <App />
    </Router>
  )
  // "<" is escaped: the data can't close the script tag
  const data = JSON.stringify(initialStaticProps ?? {}).replace(/</g, "\\u003c")

  return {
    // the Stack is empty if no route matches the url
    status: router.matchRoute(url) ? 200 : 404,
    html: `<!DOCTYPE html>
<html>
  <body>
    <div id="root">${app}</div>
    <script>window.__INITIAL_STATIC_PROPS__ = ${data}</script>
    <script type="module" src="/client.js"></script>
  </body>
</html>`,
  }
}
```

### 3. Hydrate in the browser

```tsx
import { hydrate } from "preact"
import { createBrowserHistory, LowRouter } from "@wbe/low-router"
import { Router } from "@wbe/low-router-preact"

hydrate(
  <Router
    router={new LowRouter(routes)}
    history={createBrowserHistory()}
    initialStaticProps={window.__INITIAL_STATIC_PROPS__}
  >
    <App />
  </Router>,
  document.getElementById("root")
)
```

### Good to know

- The browser never sends the hash: `props.hash` is `null` on the server. Use it in an effect, not in the first render.
- With i18n, the server needs the URL too: `new I18n(locales, { base, staticLocation: url })`. Pass `i18n` to `<Router />`, and as third param of `getStaticPropsFromUrl`.

## Components

### Router

This is the component orchestrating the routing logic thanks to the LowRouter instance passed as props.

```tsx
<Router router={new LowRouter(routes)} history={createBrowserHistory()}>
  ...
</Router>
```

#### props

- **router**: `LowRouter` - router instance
- **children**: `ComponentChildren` - main app component
- **history**: `HistoryAPI | any` - history instance ("any" because it can receive a custom history like "remix/history")
- **staticLocation**: `string` - URL to render on the server, see [SSR](#ssr)
- **initialStaticProps**: `InitialStaticProps` - static props of the first page, see [SSR](#ssr)
- **i18n**: `I18n` - i18n instance if exist

A nested Router only needs `router` and `children`.

### Stack

The Stack is a routes render manager. It receives routes information from the parent Router component
and manage the transitions between current and prev route.

#### props

- **transitions**: `(T: { prev: RouteRef; current: RouteRef; unmountPrev: () => void }) => Promise<void>` - custom transitions function
- **clampRoutesRender**: `boolean` - clamp Routes render number to two routes, prev & next
- **as**: `string` - HTML tag of the wrapper element (default `"div"`)
- **className**: `string` - class name of the wrapper element

The cool thing is that you can pass a custom transitions function to the Stack component.

example:

```tsx
<Stack
  transitions={async ({ prev, current, unmountPrev }: StackTransitionsParams) => {
    if (current?.root) current.root.style.opacity = "0"
    prev?.playOut?.().then(unmountPrev)
    if (current?.root) current.root.style.opacity = "1"
    await current?.playIn?.()
  }}
/>
```

### Link

This is a simple link component that allows to navigate to a route by clicking on it.

```tsx
<Link to={{ name: "home" }}>{"home"}</Link>
<Link to="/about">{"about"}</Link>
<Link to={{ name: "blog", params: { id: "foo" }, query: { tab: "bar" }, hash: "top" }}>{"foo"}</Link>
```

TypeScript can check the route names in `Link`, `setLocation`, `prefetch` and `useCreateRouter`, see [typed route names](https://github.com/willybrauner/low-router/tree/main/packages/low-router#typed-route-names).

#### props

- **to**: `string | { name: string; params?: RouteParams; query?: QueryParams; hash?: string }` - route name or path
- **prefetch**: `boolean` - prefetch the route on pointer enter & focus, see [prefetch](#prefetch) (default `true`)
- **onClick**: `() => void` - custom click handler
- **className**: `string` - custom class name
- **children**: `ReactElement` - link content
- **ref**: `MutableRefObject<any>` - forwarded ref

## Hooks

### useRouter

Main router hook, it returns all current instance router information (IRouterContext).
Be careful on this point, some IRouterContext information are global between all Router instances, like the history, i18n.

```ts
const router = useRouter()
```

#### returns

- **prevContext**: `RouteContext` - previous route context
- **currentContext**: `RouteContext` - current route context
- **router**: `LowRouter` - current router instance
- **base**: `string` - base path
- **routes**: `Route[]` - current router routes
- **options**: `Partial<RouterOptions>` - current router options
- **history**: `HistoryAPI | any` - history instance ("any" because it can receive a custom history like "remix/history")
- **counter**: `number` - routes counter
- **staticLocation**: `string` - static location passed to the main Router component if exist
- **i18n**: `I18n` - i18n instance if exist

example:

```tsx
const App = () => {
  const { currentContext } = useRouter()
  return <div>{currentContext.route.name}</div>
}
```

### useCreateRouter

This hook facilitates the sub LowRouter instance creation, just by giving the route name from where
the new Router need to be instantiated.

```ts
const router = useCreateRouter({ from: "admin", id: 1 })
```

#### params

- **from**: `string` - route name
- **id**: `number | string` - router id

#### returns

- **router**: `LowRouter` - new router instance

## Utils

### setLocation

This utility function allows to navigate to a route by giving a route name or path.
It is useful when you need to navigate from a function or a custom event.

```ts
setLocation({ name: "blog", params: { id: "foo" }, query: { tab: "bar" }, hash: "top" })
```

#### params

- **to**: `string | { name: string; params?: RouteParams; query?: QueryParams; hash?: string }` - route name or path

### prefetch

Loads a location before the navigation: the code of its route component and its `getStaticProps`,
cached by url. `Link` calls it on pointer enter (dispatched on touch too) & focus.
A navigation started while the request is in flight reuses it, and the route component code always
loads in parallel of the static props. It accepts the same `to` as `Link` & `setLocation`.

```ts
prefetch("/blog/foo")
prefetch({ name: "blog", params: { id: "foo" } })
```

The route component code is loaded only if it is created with `lazy`, a `preact/compat` lazy
exposing its loader as `preload`:

```ts
import { lazy } from "@wbe/low-router-preact"

const Blog = lazy(() => import("./Blog"))
const routes = [{ name: "blog", path: "/blog/:id", action: () => Blog }]
```

### clearStaticPropsCache

The result of `getStaticProps` is cached by url, until the page is reloaded.
Empty this cache when the data changes, after a login for example: the next navigations call `getStaticProps` again.
The current page keeps its props.

```ts
await login()
clearStaticPropsCache()
```

## Credits

I originally wrote the main logic of this router on [@cher-ami/router](https://github.com/cher-ami/router).
LowRouter allowed me to separate the low level routing logic, from the "Framework usage wrapper" (react, preact etc).
This library is totally independent of his first cher-ami's version.

LICENCE MIT

© [Willy Brauner](https://willybrauner.com)
