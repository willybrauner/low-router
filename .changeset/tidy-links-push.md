---
"@wbe/low-router": minor
---

Fix the location given by `createBrowserHistory` after a `push`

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
