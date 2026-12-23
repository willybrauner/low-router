---
"@wbe/low-router-preact": minor
---

Add `query` and `hash` to `Link`, `setLocation` and `prefetch`

```tsx
<Link to={{ name: "blog", query: { tab: "bar" }, hash: "top" }} />
```

`Link` also gets its `active` class on a path with accents, like `/work/café`.
