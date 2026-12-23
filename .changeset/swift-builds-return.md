---
"@wbe/low-router": patch
"@wbe/low-router-preact": patch
---

Build with tsdown instead of tsup, and bump all dependencies

tsup can't emit the type declarations with TypeScript 7. The public API doesn't change.
