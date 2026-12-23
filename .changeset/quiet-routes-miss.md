---
"@wbe/low-router": patch
"@wbe/low-router-preact": patch
---

Fix `resolve` and `resolveSync` when no route matches

- `resolve("/unknown")` no longer rejects with a `TypeError`: like `resolveSync`, it returns `{ response: undefined, context: undefined }`
- `resolve({ name: "unknown" })` and `resolveSync({ name: "unknown" })` call `onError` instead of throwing
- `onError` receives `{ pathname, input }`
- `getStaticPropsFromUrl` returns `undefined` when no route matches, without logging an error

**Behavior change**: `onResolve` is no longer called when no route matches, only `onError` is.
