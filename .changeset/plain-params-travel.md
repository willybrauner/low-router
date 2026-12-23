---
"@wbe/low-router": minor
---

Encode the params in the created urls, and decode them in the route context

## breaking change

- `context.params` and `context.hash` are decoded: remove any `decodeURIComponent` applied to them
- `createUrl` and `compilePath` encode the params: remove any `encodeURIComponent` applied to them. The slashes of the repeated params (`:name+` and `:name*`) are kept

**Before**

- `/user/John%20Doe` gave `params.id = "John%20Doe"`, while the query params were decoded
- `createUrl({ name: "user", params: { id: "a/b?c" } })` gave `/user/a/b?c`, which resolves another route
- a static path like `/été` didn't match after a refresh, since the browser encodes it
- `createUrl` compiled every route before the named one: with the `compile` function of path-to-regexp, it threw if one of them had a missing param

**After**

- `/user/John%20Doe` gives `params.id = "John Doe"`. A malformed value like `100%` is returned as is
- `createUrl` gives `/user/a%2Fb%3Fc`, and resolving it gives back the same `id`
- `/été` matches, encoded or not
- `createUrl` only compiles the path of the named route
