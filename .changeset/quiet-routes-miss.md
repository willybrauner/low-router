---
"@wbe/low-router": minor
"@wbe/low-router-preact": patch
---

Fix what happens when `resolve` or `resolveSync` doesn't match any route. First chunk of the work started in #81.

## breaking change

- `onResolve` is no longer called when no route matches, only `onError` is
- `resolve` no longer rejects when no route matches: check that `context` is defined instead
- `resolve` and `resolveSync` return a `context` typed as possibly `undefined`

**Before**

- `resolve("/unknown")` called `onError`, then rejected with `TypeError: Cannot read properties of undefined (reading 'route')`
- `resolve({ name: "unknown" })` and `resolveSync({ name: "unknown" })` threw a `TypeError` without calling `onError`
- `resolveSync("/unknown")` called `onResolve` with an undefined `context`, right after `onError`
- `onError` received no argument, while the README documented `(context, error)`

**After**

- Both methods return `{ response: undefined, context: undefined }`
- Only `onError` is called, with `{ pathname, input }`. `pathname` is undefined if the route name doesn't exist
- `getStaticPropsFromUrl` (low-router-preact) checks the context: it relied on the rejection to stop, and would have thrown on an unknown url
