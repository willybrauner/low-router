---
"@wbe/low-router-preact": minor
---

Add `clearStaticPropsCache`, to call `getStaticProps` again on the next navigations

```ts
await login()
clearStaticPropsCache()
```

The current page keeps its props.
