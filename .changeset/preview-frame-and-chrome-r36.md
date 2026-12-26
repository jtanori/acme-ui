---
"@acme/registry": minor
---

Block previews now use a definitive-height frame (`h-svh` + `h-full` iframe, no `min-h-svh`) and render the demo bar inside the shell content column, so the fixed sidebar no longer paints over it and the document stops overflowing by the bar's height (#105). The `auth` preview, which has no shell, scrolls on its own with a sticky bar.

Preview chrome becomes a documented invariant: **R36** in `SPEC.md` §5.1. Docs chrome stays on the top edge of a preview and never covers a block's own bottom furniture (CRUD bulk actions, Settings save bar); the artifact keeps its in-preview chrome (sidebar, breadcrumb, search) and docs does not duplicate it; preview frames always have a definite height; depth comes from `--z-*` tokens and z is never compared across the iframe boundary (#108). The rule is enforced for block pages by `scripts/check-docs-routes.mjs`.
