---
"@wbe/low-router-preact": minor
---

Support the query and the hash in navigations

```tsx
<Link to={{ name: "blog", query: { tab: "bar" }, hash: "top" }} />
```

- `Link`, `setLocation` and `prefetch` accept `query` and `hash`
- When only the query or the hash changes, the page gets the new `query` and `hash` without transition. It kept the old ones before
- The `getStaticProps` cache takes the query into account: `/search?q=b` no longer shows the data of `/search?q=a`
- A slow `getStaticProps` no longer replaces the page of a more recent navigation
- `Link` keeps its `active` class when the page gets a query or a hash, and gets it on a path with accents
