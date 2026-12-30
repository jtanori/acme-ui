---
"@acme/registry": minor
---

Add composable Sidebar submenu primitives and a flyout-aware disclosure helper:

- New `SidebarMenuSub`, `SidebarMenuSubItem`, `SidebarMenuSubButton` primitives for nested navigation.
- New `SidebarMenuCollapsible` helper: expanded desktop/tablet and mobile drawer use inline disclosure (`aria-expanded`/`aria-controls`, Chevron rotation, controlled/uncontrolled state); collapsed desktop/tablet rail opens an accessible popover flyout anchored to the icon with focus/keyboard handling, active-state roll-up and tooltip coordination.
- `Sidebar` registry dependencies now include `collapsible` and `popover`; `PopoverContent` accepts optional `portalContainer` so docs/sandbox portals can inherit local theme tokens; docs, contract and demo updated for submenu behavior across desktop, tablet and mobile.
