---
"@acme/registry": major
---

Make `shell` and `crud` blocks router-neutral and remove Next router coupling from the registry:

- `shell`: `AppSidebar` and `SiteHeader` no longer import `next/navigation`. Consumers pass `activePath`, `pathname` and `linkComponent` (e.g. `next/link` or another router Link); `ShellLayout` forwards them. `isActive` matches exact route or path segment prefix. `layout.tsx` now installs as `components/shell-layout.tsx` (`registry:component`) instead of a Next page target.
- `crud`: the item now ships only the pure `CrudPage` component (`components/crud-block.tsx`, `registry:component`). The Next URL wrapper (`UsersPage`) and seeded `users-table.tsx` demo moved to docs as a consumer example. Wire `search`, `statusFilter` and `page` adapter props to your own URL/router state.
- Add `scripts/check-registry-boundaries.mjs` and gate it in `scripts/verify.sh` so `packages/registry` cannot import `next/*` again.
- `contractsVersion` bumps to 2.0.0 (breaking block files/targets and shell API additions). See `apps/docs/content/docs/migration.mdx` for migration notes.
