---
"@wbe/low-router": minor
"@wbe/low-router-preact": minor
---

Check the route names with TypeScript, once the app declares them

```ts
declare module "@wbe/low-router" {
  interface Register {
    routeName: EPages // or RouteNames<typeof routes>
  }
}

router.createUrl({ name: "nope" }) // type error
```

`Link`, `setLocation`, `prefetch` and `useCreateRouter` are checked too. Without this declaration, a name is still any `string`.
