---
"@wbe/low-router-preact": minor
---

Prefetch routes before the navigation

- `prefetch(to)` loads the code of the route component and its `getStaticProps`, cached by url. It accepts the same `to` as `Link` & `setLocation`.
- `Link` prefetches on pointer enter (touch too) & focus, `prefetch={false}` to opt out.
- `lazy(loader)`: a `preact/compat` lazy exposing its loader as `preload`, used to load the route component code.
- On navigation, the route component code loads in parallel of `getStaticProps`, and a request started by a prefetch is reused instead of sent again.
- Fix: a navigation served by the static props cache no longer keeps the props of the previous page of the same route.

**Behavior change**: `Link` now calls `getStaticProps` (and the route `action`) on pointer enter & focus, before any click. A `getStaticProps` reading a global state at navigation time (`window.location`, a store) now reads it on hover, and its result is cached. Set `prefetch={false}` on a `Link` to keep the previous behavior.
