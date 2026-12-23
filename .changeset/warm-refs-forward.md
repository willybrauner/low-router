---
"@wbe/low-router-preact": minor
---

Support Preact 11, Preact 10 is still supported

The `preact` peer dependency is now `^10.29.0 || ^11.0.0`. Existing route components using `forwardRef` work with both versions, without change. With Preact 11, a route component can also receive `ref` as a prop:

    function HomePage(props: { ref?: Ref<RouteRef> }) {
      useImperativeHandle(props.ref, () => ({ root, playIn, playOut }), [])
    }

The `RouteRef` type is now exported, and its `name` is optional.

With Preact 11 and SSR, use `preact-render-to-string` 6.8.2 or later.

**With Preact 11**, the Stack doesn't run the transition to a route component that exposes no ref: the previous page stays mounted. Expose a ref on each route component.
