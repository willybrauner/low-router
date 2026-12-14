---
"@wbe/low-router-preact": patch
---

`lazy`: render a preloaded component without suspending

Once `preload()` has resolved, the component renders synchronously instead of suspending for a microtask. A lazy page hydrated after `preload()` keeps its server DOM, nested lazy components included (ex: a lazy page rendering a lazy content).
