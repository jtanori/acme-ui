---
"@acme/registry": patch
---

Make the Sidebar trigger accessible and its persistence failure-proof: `SidebarTrigger` now exposes `aria-expanded` (in sync with the panel), `aria-controls` pointing at a stable `id` on the panel, `data-state`, `aria-keyshortcuts="Meta+B Control+B"` and a `title` announcing the shortcut. The `sidebar_state` cookie is written from a `useEffect` with `try/catch` instead of inside the `setOpen` updater — the updater stays pure and a blocked cookie write (sandboxed iframe) can no longer swallow the toggle. The primitive writes the cookie but never reads it: consumers read it server-side and pass `defaultOpen`, which avoids a hydration mismatch. No public API change.
