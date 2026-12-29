# Audit — Stitch kitchen-sink pages vs current foundations

> Source: the four Stitch renders generated from the ACME-UI initial defaults
> (Tokens, Forms & Actions, Overlays & Feedback, Data & Navigation).
> **Sidebar is explicitly out of scope** and was not audited or changed.
> Everything below is about **component foundations**: tokens
> (`packages/tokens/globals.css` + `packages/registry/themes/base.css`),
> primitive defaults (`packages/registry/components/ui/*`), and the contracts
> that describe them. Page/demo layout that Stitch invented (section frames,
> `region: header/toolbar/content` annotations, invoice rows) is composition,
> not foundation, and is marked as such.

Legend: **Fixed** = foundation changed in this change · **Composition** =
already achievable with existing primitives + `className` (R7/R34), no code
needed · **Follow-up** = real foundation gap that needs its own issue (new
registry item or visual sweep) · **Aligned** = verified equal, no change.

---

## 1. Tokens (Stitch p.1 — "Tokens / Tipografía / Superficies")

| # | Stitch shows | Current (before) | Foundation change | Status |
|---|---|---|---|---|
| T1 | Accent primitives `400/500/600` for blue, indigo, red, green, amber (SPEC §4.1 already promises this) | Missing `blue-400`, `red-400`, `amber-600`, `green-400`, `indigo-400`; extra undocumented `info-*`/`violet-*` families | Completed the five Stitch scales in `globals.css`/`base.css`. `info`/`violet` kept and now documented as extensions (semantic/gradient only) | **Fixed** |
| T2 | Red scale darkens 400→500→600; amber darkens 400→500→600 | Inverted: `red-600` (L .58) was lighter than `red-500` (L .549); `amber-500` lighter than `amber-400` | Swapped 500↔600 (red) and 400↔500 (amber) values so every family is monotonic in L. Semantic anchors re-checked by `pnpm check:contrast` (destructive/warning pairs now resolve to the former sibling value) | **Fixed** |
| T3 | `accent` is a pale blue-grey chip, visibly distinct from neutral `muted`; ghost/menu/select highlights are that same pale blue | `--accent` ≡ `--muted` in both themes (`neutral-100` / `neutral-850`) — hover/selection surfaces indistinguishable from muted surfaces; the separate `--hover` token was dead (no component used it) | Light `--accent: var(--blue-50)`; dark `--accent: oklch(0.27 0.028 262)` (bluish surface). `--hover` now aliases `--accent`. Flows automatically to Button ghost/outline hover, DropdownMenu + Select highlight, breadcrumb hover, master-detail selection | **Fixed** |
| T4 | Level 3 = "scrim **60%** + shadow-lg": panels sit on a **dark** translucent veil (also all Dialog/Alert/Sheet crops) | Overlay was `bg-background/80` — an 80% *near-white* veil in light mode (docs even justified it as "Vercel-style light overlay", `surfaces.mdx`) | New structural token `--scrim` (light: neutral-950 @60%, dark: black @70%) exposed as `bg-scrim`; Dialog/AlertDialog/Sheet overlays use it. `surfaces.mdx` + SPEC §5 corrected | **Fixed** |
| T5 | Soft status text on `/10` tints needs a darker step than the solid token (table badges: brown-amber on cream, deep green on pale green) | No soft-foreground tokens; `text-warning` (mid amber) on `bg-warning/10` would fail contrast | Added `--{primary,destructive,success,warning,info}-soft-foreground` (light deep steps; dark bright steps, verified ≥4.5:1 against the `/10` tint composite in both themes) | **Fixed** |
| T6 | Neutral strip `0…950`; component-linkage strip `bg: primary / text: primary-foreground`, solid `success` badge | Code also carries internal `neutral-850/925` (not in the strip) | No change: extra internal steps are used by dark elevation (R14) and are not part of the published scale claim "0–950" is satisfied by presence of the 12 steps | Aligned |
| T7 | Type scale 36/30/24 semibold → 20 medium → 14 regular → 12 muted; Inter + JetBrains Mono 12 for code | SPEC §4.4 scale matches; tokens expose `font-sans`/`font-mono` | No token change. The *Foundations docs view* lacks the typography-scale and button-height sections Stitch shows — demo presentation, see F1 | Aligned (tokens) / Follow-up (demo) |
| T8 | Radii `sm 6 · md 8 · lg 10 · xl 14`; button heights 32/36/40 | `--radius: 10px` deriving exactly that scale; Button `sm h-8 / default h-9 / lg h-10 / icon size-9` | Verified equal | Aligned |

## 2. Forms & Actions (Stitch p.2)

| # | Stitch shows | Current (before) | Foundation change | Status |
|---|---|---|---|---|
| F-A1 | Button matrix: 6 variants × Default/Hover/**Focus**/Disabled/Loading; focus = crisp blue ring; disabled = pale tinted solid; loading = small arc spinner + label | Sizes/variants equal; loading equal. Focus = `ring-[3px] ring-ring/50` soft halo everywhere (fields *and* buttons); global `:focus-visible` also 3px/50 | Kept the halo for fields (it matches Stitch's input focus); unifying buttons/tabs to a crisp `ring-2`+offset needs a light/dark visual sweep — deferred deliberately, see FU2 | Aligned except focus discipline (Follow-up) |
| F-A2 | Spinner sizes 12/16/24/32, thin arc on a faint track | Only `size-4` default (size via `className` worked), `strokeWidth=4` (heavy) | `strokeWidth` 4→3 in `spinner.tsx`; size steps documented in contract (`size-3\|4\|6\|8`) | **Fixed** |
| F-A3 | Badge catalogue: solid variants (+ icon row) — but the *same* statuses in tables/lists are soft pills (see §4) | Only solid variants, `rounded-md`; no soft/pill option | Added pill soft variants `defaultSoft…infoSoft` (`bg-*/10` + semantic text, T5) in `badge.tsx` | **Fixed** |
| F-A4 | Avatar: 4 photo sizes, initials fallbacks, coloured stack (`AM JR CL DF +3`), name+email with green presence dot | `AvatarImage` lacked `object-cover` (its own contract promised it); no presence-dot primitive; fallback single muted colour | Added `object-cover`; added `AvatarBadge` (status dot, `bg-success ring-2 ring-background`). Stack/colours are consumer `className` on `Avatar`/`AvatarFallback` (R7/R34) — correct as composition | **Fixed** + Composition |
| F-A5 | Separator used *with label* ("o continúa con"), vertical between menu items, and as settings row dividers | Primitive only draws the line | All three are compositions (`flex` row with two `Separator`s + span, `orientation="vertical"`, stacked rows). No new foundation primitive justified | Composition |
| F-A6 | Kbd groups (`⌘ ↑ ⌥ Enter Esc`, `⌘K Ctrl B`), kbd inside search field and inside a black button ("Cerrar diálogo `Esc`") | Only light `default` kbd; group gap 4px | Added `Kbd variant="inverted"` (translucent light chip for dark surfaces: tooltips, default buttons) + exported `kbdVariants`; `KbdGroup` gap 4→8px | **Fixed** |
| F-A7 | Skeleton pending/success pairs with identical geometry, pale bars | `bg-muted animate-pulse rounded-md` | Verified equal (R24 behaviour is the consumer's geometry) | Aligned |
| F-A8 | Input (36px): placeholder / filled / focus (blue border + halo) / disabled (muted fill) / invalid (red border + halo + message); search input with leading icon + kbd; password with eye; file picker with chip button + filename | Height/focus/invalid equal. Disabled was `opacity-50` on transparent → stayed white; `file:` button unstyled | Disabled → `disabled:bg-muted disabled:text-muted-foreground` (Input/Textarea/Select trigger). `file:` now renders as a `bg-secondary` bordered chip. Search/password adornments need an input-group primitive — see FU1 | **Fixed** + Follow-up (adornments) |
| F-A9 | Textarea: same state set; disabled = muted fill; invalid + counter | Equal except disabled (as F-A8) | Same disabled fix | **Fixed** |
| F-A10 | Label card: required `*` red, optional suffix muted, disabled label muted | `Label` has `peer-disabled`/`group-data-[disabled]` handling; required `*` lives in `FormField` | Verified; optional suffix is consumer text inside `Label` | Aligned |
| F-A11 | Checkbox: unchecked/checked/indeterminate/focus/disabled/invalid; label+description rows | `size-4 rounded-xs(4px)`, checked/indeterminate primary, `aria-invalid` destructive — equal | No change | Aligned |
| F-A12 | Switch labelled "36×20px": unchecked pale track, white thumb, checked primary, disabled pale, focus ring | Track `h-5 w-9` (=20×36 ✓) but thumb sat flush-left (no inset) and travelled flush-right | Added `px-0.5` to the track in `switch.tsx` (2px inset both ends; travel unchanged) | **Fixed** |
| F-A13 | "Invitar miembro" FormField anatomy: label → control → **error and description both visible** (red error line, then grey description) | `FormField` rendered `error ?? hint` — mutually exclusive; only one message, one `aria-describedby` id | Both paragraphs now render (two `form-message` slots distinguished by `data-state="error"/"hint"` — the pre-existing slot contract preserved per R35) and `aria-describedby` joins both ids (`form-field.tsx`) | **Fixed** |
| F-A14 | Select: placeholder/filled/focus/disabled/invalid; open menu = popover surface, group label, check right on selected, pale highlight, disabled item muted | Equal except disabled trigger (F-A8) and highlight colour (T3) | Disabled fill + accent tint fix flows through; menu geometry already matched | **Fixed** (via T3/F-A8) |

## 3. Overlays & Feedback (Stitch p.3)

| # | Stitch shows | Current (before) | Foundation change | Status |
|---|---|---|---|---|
| O1 | Popover "Filtros" panel anchored to trigger, `side="right"` mini-popover note | `w-72 rounded-lg p-4 shadow-md`, scale animation | Verified equal (width/radius/padding/shadow) | Aligned |
| O2 | Tooltip: inverted pill in 4 directions **with arrow**, one with `⌘K` kbd chip inside | Inverted pill equal, but **no arrow rendered**; no dark-surface kbd | Rendered Radix `Arrow` (`fill-foreground`, `data-slot="tooltip-arrow"`); `Kbd variant="inverted"` for the chip (F-A6) | **Fixed** |
| O3 | Dialog: centred **480px** panel on dark scrim, title/description, fields, Cancelar + Guardar cambios, close × | `max-w-lg` = 512px; light scrim (T4) | `max-w-120` (480px, spacing scale — no arbitrary px) + `bg-scrim` in `dialog.tsx` | **Fixed** |
| O4 | AlertDialog: destructive icon disc **left of title**, Cancelar (focused) + Eliminar destructive; second panel = in-progress state (spinner + "Eliminando…" + disabled Cancelar) | Flat header (no media slot), light scrim, 512px; action had no loading affordance | `max-w-120` + `bg-scrim`; new `AlertDialogMedia` (destructive disc, `data-slot="alert-dialog-media"`) to compose beside the header. In-progress state = `Spinner`/`Button loading` composed by the consumer (Radix Action) — documented in contract | **Fixed** + Composition |
| O5 | DropdownMenu: label, highlighted item (pale blue), shortcut hints right, checked item (blue check), sub-menu open to the side, disabled item, destructive item separated | Geometry/highlight/check/submenu/destructive all present; highlight was neutral (T3); checked icon inherited `text-muted-foreground` | Accent fix (T3) gives the pale-blue highlight. Check-icon colour: still muted — minor, noted in FU3 | **Fixed** (T3) |
| O6 | Sheet: **400px** lateral panel, fixed footer with top border (Cancelar/Guardar), 4 direction variants | `w-3/4 max-w-sm` = 384px; footer had no separating border | `w-full max-w-100` (400px) for left/right in `sheet.tsx`; `SheetFooter` gains `border-t pt-4`; scrim token | **Fixed** |
| O7 | Sonner stack bottom-right; anatomy note: popover surface `#FFFFFF`, 1px `#DBDEE5` border, medium shadow, semantic icon left; error toast carries a "Reintentar" action | Surface/border/radius/icons already mapped; `--warning-bg`/`--info-bg` unset; no close button by default | Added `--warning-bg`/`--info-bg: var(--popover)`; `closeButton` on by default in the `Toaster` wrapper (overridable). Action button is sonner `action` composition | **Fixed** + Composition |

## 4. Data & Navigation (Stitch p.4, sidebar excluded)

| # | Stitch shows | Current (before) | Foundation change | Status |
|---|---|---|---|---|
| D1 | Breadcrumb: standard + hover pill on the hovered crumb; collapsed "…" **opens a menu**; home-icon first crumb; last crumb semibold | Hover only recoloured text; `BreadcrumbEllipsis` was a decorative `<span role="presentation" aria-hidden>` (not operable); page crumb regular weight | `BreadcrumbLink`: hover pill (`hover:bg-accent`, T3). `BreadcrumbEllipsis` gains an operable `asChild` mode (consumer's own `<button type="button">` with `aria-label="Mostrar ruta oculta"`) for `DropdownMenuTrigger/PopoverTrigger asChild` composition; the legacy decorative `<span role="presentation" aria-hidden>` remains the default for bare usage (contract preserved per adversarial review, PR #79). `BreadcrumbPage`: `font-medium`. Home icon = consumer content | **Fixed** |
| D2 | Card: plan card, metric card (€48.230, +12% trend chip), interactive cards rest/hover (hover = **blue border** + blue chevron) | Interactive hover was neutral `border-foreground/15` | Interactive hover → `border-primary/50` in `card.tsx`. Metric/trend composition unchanged (`Badge` soft chip helps) | **Fixed** |
| D3 | Empty: main dashed state (disc icon, title, description, primary+link CTAs) **and** compact horizontal state (icon left, text left, CTA right — "Sin resultados para «acme» / Limpiar filtros") | Only centred vertical dashed form; icon media was a rounded square | `Empty variant="compact"` (row, solid border, `p-4`, left-aligned; CTA pushed right with `ml-auto`); `EmptyMedia variant="icon"` is now a circular disc | **Fixed** |
| D4 | ErrorState ×3: (a) large with circled-`!` disc, description, **diagnostic code chip** (`ERR_TIMEOUT · req_8f2c`), retry; (b) compact inline in table area (small ⚠, title, code, Reintentar right); (c) retrying state (spinner + "Reintentando…", button disabled) | Single form: triangle in rounded square, generic copy defaults, no code, no retrying state, no compact form | Reworked `error-state.tsx`: disc + `CircleAlert`; new `code` chip; new `retrying`/`retryingLabel` wired to `Button loading`; new `variant="compact"` row form | **Fixed** |
| D5 | DataState 2×2 in equal containers: pending skeletons, error (disc icon + retry), empty (plain icon + CTA), success list with soft status pills; header chip `pending > error > empty > success` | Orchestrator order equal (R19); defaults compose Empty/ErrorState/Skeleton (inherit D3/D4 fixes); success rows were consumer markup with solid badges | No logic change; kitchen-sink demo now uses `*Soft` badges (F-A3). Equal-container heights are demo layout | **Fixed** (via D3/D4/F-A3) |
| D6 | Table: sentence-case headers (**no uppercase**, no tinted header row), sortable "Fecha ↓", avatar+name client cells, mono amounts, soft status pills, selection checkbox column, footer "1 de 48 seleccionadas" + Anterior/Siguiente | `TableHead` was `text-xs uppercase tracking-wide`; header row `bg-muted/50` (and hoverable); footer `bg-muted/50` | `TableHead` → `text-sm font-medium text-muted-foreground` (no uppercase/tracking); `TableHeader`/`TableFooter` lose the muted fill (header rows also lose hover). Sort arrow, avatars, pagination = composition | **Fixed** |
| D7 | Tabs: segmented (white pill on muted track) **and** underline variant with counter ("Facturas 12" blue + 2px underline, full-width baseline); hover/focus/disabled states | Only segmented existed; no underline treatment, no `TabsList` variant API | `TabsList variant="segmented" \| "underline"` (+ `tabsListVariants` export) in `tabs.tsx`; trigger overrides via `group-data-[variant=underline]:*` (transparent bg, `text-primary` + `border-primary` when active). Counter = `Badge` composition (use `defaultSoft`) | **Fixed** |
| D8 | Page anatomy: `region: header` (crumb, `Clientes` title, description, actions right), `region: toolbar` (search + filters right), `region: content` cards; **mobile: actions stacked, primary full-width on top** | `PageTitle` was `text-2xl` (Stitch page title = 20px); `PageActions` never stacked; no toolbar region primitive | `PageTitle` → `text-xl`; `PageActions` → `flex-col-reverse [&>*]:w-full sm:flex-row sm:[&>*]:w-auto`; new `PageToolbar` export in `page.tsx`. Region labels are Stitch annotations, not components | **Fixed** |
| D9 | Section headers on kitchen pages themselves (`1. Breadcrumb` + muted description + right-aligned mono chip `c15-breadcrumb`) | Docs MDX frames differ | Presentation of the docs pages, not a component foundation — the chip is a badge-sized label the docs can compose. Out of scope here | Composition |

## 5. Cross-cutting / internal inconsistencies in the Stitch renders

Stitch contradicts itself in three places; the foundation now supports both
readings instead of picking one silently:

1. **Badges**: solid in the catalogue (F-A3), soft pills in tables/lists
   (D5/D6), solid pill in the tokens strip. → Solid variants kept; soft pill
   variants added. Which one appears where is a *usage* rule (catalogue/CTA
   contexts solid; dense data cells soft), now expressible in the API.
2. **Empty icon**: disc in the main empty (D3), plain small icon in
   DataState-empty (D5). → `EmptyMedia` keeps both `default` (plain) and
   `icon` (disc) media variants; `compact` composes either.
3. **Shadows**: Stitch cards/popovers are border-first with barely visible
   shadow, dialogs/popovers show a soft `shadow-md/lg`. Current tokens
   (`shadow-sm` on Level 1, `md` on Level 2, `lg` on Level 3, per SPEC §5)
   match those readings; no change.

## 6. Follow-ups (real gaps, deliberately not in this change)

- **FU1 — Input adornments (`InputGroup`)**: search icon + trailing `Kbd`,
  password eye toggle (F-A8). Needs a new registry item with its own
  contract, docs page and demo (audit gate requires all three) — own issue.
- **FU2 — Focus-ring discipline**: Stitch buttons/tabs show a crisp 2px ring
  (often offset), fields show a soft halo. Today everything is
  `ring-[3px] ring-ring/50`. Unifying per-component-class needs a light+dark
  visual pass and touches most primitives — own issue with screenshots.
- **FU3 — Dropdown checked-icon colour**: Stitch checked item icon is blue;
  ours inherits `text-muted-foreground` from the item svg rule. One-line
  foundation tweak, but bundle it with FU2's visual sweep to review once.
- **FU1b — Foundations docs view**: rebuild `FoundationsKitchenSink` to the
  Stitch strip layout (continuous neutral strip, 5-accent row, semantic
  chips with paired `Aa`, typography scale, button heights, surface stack).
  Presentation work in `apps/docs/components/docs/*`, not a foundation change.

## 7. What did *not* change (verified aligned)

Button variant/size scale (32/36/40, icon 36), radius scale (6/8/10/14),
input height 36px and invalid treatment, checkbox geometry/states, switch
36×20 track (inset fixed, size was already right), popover geometry, menu
geometry/shortcuts/submenus, tooltip inversion/padding, skeleton colour,
separator primitive, label behaviour, DataState resolution order (R19),
z-index tiers, motion tokens, and the 4px spacing grid.

---

## 8. Follow-up aplicado después — issue #221 (pase de coherencia visual)

Este documento es el registro de un pase concreto; lo que vino después no lo
reescribe, pero sí corrige dos afirmaciones que ya no son ciertas:

- **Radios (fila T8).** La escala pasó de `6/8/10/14` a **`4/6/8/12/16`**
  (`--radius: 0.75rem`, derivación `xs=4 · sm=-6 · md=-4 · lg=base · xl=+4`)
  para que el radio baje un paso por nivel de anidamiento. SPEC §4.1 se
  actualizó en el mismo pase.
- **Superficies.** El canvas light pasó a `--background: neutral-100` y
  `--muted: neutral-200`; en dark `--card: neutral-900`, `--popover: neutral-850`
  y `--sidebar: neutral-900` → Nivel 2 por encima de Nivel 1 (SPEC §4.3).
- **Select.** El viewport **no** se recortaba: con `h-(--radix-select-trigger-height)`
  Radix aplica `flex: 1` (`flex-basis: 0`) y `min-height: auto` sobre el
  viewport, así que la altura la fija el contenido. Medido en el navegador con
  hidratación real: 3 ítems → viewport de 104 px, `scrollHeight === clientHeight`,
  los tres ítems visibles, sin scroll. El `h-` original se conserva.


## 9. Cierre del pase — #221 (verificación final)

Últimos puntos que se cerraron al final del pase, todos verificados sobre la
build de producción (no sobre SSR):

- **Segmentado coherente.** El `Toggle` segmentado encendía con `bg-card`
  mientras que `TabsList variant="segmented"` enciende con `bg-background`:
  dos controles vecinos con dos superficies distintas. Ahora ambos encienden
  con `bg-background` y el `ToggleGroup` segmentado usa `w-fit` (no se estira).
- **Fundations sin "Spacing y radios" duplicado.** La sección 5 tenía dos
  párrafos sin título que se leían como dos secciones más; ahora son
  `h3` "Spacing" y "Radios" dentro de la única `h2` "Spacing y radios".
  Además cada `h2` de sección tiene id propio y el `section` lo referencia con
  `aria-labelledby` (antes apuntaba al propio `section`, que no era un nombre
  accesible válido).
- **Contraste de enlaces en prosa.** Con `--muted: neutral-200` el `primary`
  sobre una superficie atenuada baja a 4.43:1 (mínimo 4.5:1). Los enlaces con
  `<code>` en la prosa markdown usan ahora `primary-soft-foreground`
  (5.49:1 en light). `audit-a11y`: 186 cargas, 0 violaciones.
- **Bundle.** El catálogo de contratos (~235 kB) lo importaban tres
  componentes `"use client"`, así que viajaba al navegador en cada ruta de
  docs. Ahora el contrato se resuelve en el servidor y se pasa por props:
  cada ruta pierde ~41 kB gzip (piso 325 → 284 kB) y el techo de
  `scripts/bundle-budget.json` baja de 326 a 290 kB.
- **Capturas.** La evidencia visual de este pase son las 4 páginas del kitchen
  sink en light y dark. Se reproducen sin mergear a `main`:

  ```bash
  gh workflow run screenshots.yml --ref <rama> -f group=kitchen-sink -f theme=both
  gh run download <run-id> -n screenshots
  ```

  Referencia completa de grupos e inputs: [docs/screenshots.md](./screenshots.md).
