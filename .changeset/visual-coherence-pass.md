---
"@acme/registry": major
---

Coherence pass over surfaces, radii, disabled/loading states and the kitchen-sink presentation (#221).

- **Tokens.** `--radius` moves from `0.625rem` to `0.75rem` and the derived scale becomes `xs 4px · sm 6px · md 8px · lg 12px · xl 16px`, so the radius steps down one level per nesting depth. Light canvas is `--background: neutral-100` with `--muted: neutral-200`; dark raises `--card` to `neutral-900`, `--popover` to `neutral-850` and `--sidebar` to `neutral-900`, so level 2 always sits above level 1. The elevation ramp is re-graded with a tinted, better-separated set of shadows.
- **Disabled states.** `Slider` and `Label` used `data-[disabled=true]`, which never matches the empty `data-disabled=""` attribute Radix emits; both now use attribute-presence selectors, so a disabled slider actually dims and its label fades with it.
- **`Button`.** `loading` no longer inherits `disabled:opacity-50`, so an in-flight action keeps the CTA's opacity (the state is already announced with `aria-busy` + spinner); `size="sm"` keeps `text-sm` instead of dropping to `text-xs`.
- **`FormField`.** `required` now reaches the control: `aria-required="true"` always, plus the native `required` attribute when the child is a native form control. The asterisk stays decorative.
- **`ToggleGroup` (breaking).** The `default` variant is removed: the group ships a segmented track (`segmented`, the new default) aligned with `TabsList variant="segmented"`, and `outline` keeps loose bordered items. Replace `variant="default"` with `variant="segmented"` or `variant="outline"`.
- **`Toggle` (additive).** New `segmented` variant for a toggle living inside a segmented group; `default` and `outline` are unchanged.
- `contractsVersion` bumps to 3.0.0 (breaking variant removal + token scale change). See `apps/docs/content/docs/migration.mdx` for migration notes.
