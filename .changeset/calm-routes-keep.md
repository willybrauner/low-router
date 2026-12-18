---
"@wbe/low-router-preact": minor
---

Store the static props on the route context instead of the shared route object

Contexts matching the same route (ex: a catch-all `/:path*`) share the same `route` object. The Router used to write the merged static props on `route.props` before dispatching the navigation, so every mounted context read the last navigation's props: during a transition, the outgoing page re-rendered with the incoming page's data.

The merged props are now assigned to `context.props`, and the Stack reads `context.props ?? context.route.props`. Each context keeps the props of its own navigation, even while two pages of the same route are mounted:

    before: context A -> route(props: A) <- overwritten by navigation B -> route(props: B)
            A and B read the same route.props: both render B

    after:  context A -> props: A -> route(_props) <- shared, never written
            context B -> props: B ->    ^
            A and B read their own props: each renders its own data

**Behavior change**: `route.props` is no longer written by the Router. Code reading `context.route.props` outside the Stack to get the navigation props now reads the route definition props (often `undefined`). Read `context.props` instead. The Stack falls back on `route.props`, so routes without `getStaticProps` render as before.
