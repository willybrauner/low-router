---
"@wbe/low-router": minor
---

Encode the route params in the urls, and decode them in the context

```js
router.createUrl({ name: "user", params: { id: "a/b" } }) // "/user/a%2Fb", was "/user/a/b"
router.resolveSync("/user/John%20Doe").context.params.id // "John Doe", was "John%20Doe"
```

- Paths with accents, like `/été`, match after a refresh too
- `createUrl` works with the `compile` function of path-to-regexp

**Breaking change**: don't encode or decode the params yourself anymore. `context.hash` is decoded too.
