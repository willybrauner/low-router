---
"@wbe/low-router": minor
---

Add `query` and `hash` to `createUrl`, `resolve` and `resolveSync`

```js
router.createUrl({ name: "search", query: { q: "foo" }, hash: "top" }) // "/search?q=foo#top"
```

`params` is now optional in `resolve({ name })`, as documented.
