# Audit — Stitch block pages vs current system (segments 1–2: all 8 blocks)

> Sources: Stitch renders of the blocks pages (`image-5…12`: Panel, current
> basic frame, Clientes, Facturas master-detail, Mensajes three-column,
> Ajustes, login, Configura tu espacio) vs the registry blocks
> (`packages/registry/blocks/*`), docs demos (`apps/docs/components/block-demos`),
> the docs frame (`block-shell.tsx`), block contracts, SPEC (archetypes §7,
> R26–R30, token table §4) and foundations **after** PR #79.
> **Audit only — no code changed yet.** §7 records the user's segment-1
> decisions; §8–§9 answer the two SPEC questions raised there.

Legend: **Aligned** = verified equal · **Foundation** = token/component change ·
**Block** = composition or API change inside the block · **Demo** = docs demo
data/presentation · **Frame** = docs BlockShell chrome · **Contradiction** =
Stitch contradicts itself or the system; reconciliation decision recorded.

---

## 0. Root cause of "las páginas son muy básicas" (verified, not Stitch vs code)

1. **Docs demos reimplement the blocks instead of rendering them.**
   `DashboardDemo`/`CrudDemo` (`apps/docs/components/block-demos/index.tsx`)
   duplicate block logic inline, simpler and divergent: `CrudDemo` has no
   `PageHeader`/card frame/pagination, renders raw English status text
   (`active`) and maps `inactive → destructive` badge (wrong semantics);
   `DashboardDemo` puts the delta badge under the title (the registry block
   puts it in `CardAction`). Even where the registry block is ahead of Stitch,
   the demo doesn't show it.
2. **Block contracts promise more than the blocks deliver** (see §3): crud
   promises URL state (R26), pagination and a floating bulk bar; dashboard's
   own contract calls the chart a *"gráfica placeholder"*.
3. **Registry demo file ships empty**: `blocks/crud/users-table.tsx` starts
   `users=[]` → installed page opens on the Empty state, hiding the table.
4. **Blocks are presented without the shell**: demos render bare content in
   the docs frame; every Stitch render shows the block **inside** the app
   shell (sidebar + topbar). Composition with `shell` is part of the target.

## 1. Frame — docs BlockShell toolbar × block navbar (user-flagged conflict)

Confirmed defects when a shell-based block renders inside `BlockShell`:

| # | Defect | Evidence | Severity |
|---|---|---|---|
| F1 | **Double sticky chrome**: docs toolbar (`sticky top-0 z-(--z-sticky)=10`, `min-h-14`) stacks over the block's `SiteHeader` (`sticky top-0 z-(--z-header)=20`, `h-14`). Two navbars always visible. | `block-shell.tsx:~55`, `site-header.tsx:12`; z tokens `globals.css:296-297` | High — the flagged conflict |
| F2 | **z-order inverted**: block header (20) paints **over** the docs toolbar (10) where they overlap while the docs scroller scrolls — the frame chrome loses to the framed content. | z tiers above | High |
| F3 | **Nested scrollports (R27 violation in docs context)**: docs `main` is `overflow-auto p-4`; `ShellLayout` root is `h-svh` (100% of the *viewport*, taller than the frame area below the docs toolbar) with its own `main overflow-auto`. Result: outer scrollbar scrolls the whole shell (sidebar included) + inner scrollbar = double scroll, exactly what R27/`shell` contract ("Solo `main` y `SidebarContent` hacen scroll") forbids. | `block-shell.tsx` main, `shell/layout.tsx:12-19` | High |
| F4 | **Mobile preview doesn't adapt**: wrapper `max-w-sm` (384px) but the block sidebar responds to *viewport* breakpoints (`md:`), not container width. On a desktop browser the sidebar (16rem) stays expanded and crushes content to ~128px; the block's offcanvas (R30) can't trigger. Desktop/mobile toggle therefore misrepresents every shell block. | `block-shell.tsx` viewport wrapper, `sidebar.tsx` (`md:`/`peer-data`) | High |
| F5 | **Two theme toggles** when composed (docs `ThemeToggle` in frame + block header toggle in Stitch renders) with unclear ownership (docs theme vs app theme). | `block-shell.tsx`, image-5/7 topbar | Medium |
| F6 | Frame insets the block by `p-4` with docs background around a supposedly *full-screen* page. | `block-shell.tsx` main | Low |

**Requirement recorded**: the docs toolbar must work cleanly with block pages.
Options for the implementation segment (recommendation: 1+3, decide 2):

1. **Height chain fix** — frame `main` becomes `min-h-0 flex-1 overflow-hidden`;
   preview wrapper `h-full` instead of relying on `h-svh`; `ShellLayout` root
   `h-svh → h-full min-h-0` (standalone installs still fill the app layout
   height). Single scrollport owner inside blocks (R27 restored), docs toolbar
   stays outside it (already is).
2. **Mobile preview strategy** — (a) force-collapse shell sidebar in mobile
   preview via a `ShellLayout` prop (controlled `SidebarProvider`), or
   (b) container queries in `sidebar.tsx` (`@md:` variants), or (c) iframe
   with real mobile viewport. (a) is cheapest; (b) is the general fix.
3. **z/sticky contract** — frame header keeps the top tier (raise docs frame
   above block chrome or lower block header within frame via prop); with (1)
   there is no overlap, so this becomes belt-and-braces.

## 2. Shell block (sidebar + site header) vs renders

| # | Stitch shows | Current | Classification |
|---|---|---|---|
| S1 | Active nav item: **pale blue bg + blue icon/text** (both renders) | `--sidebar-accent: var(--neutral-100/850)`, foreground neutral-900/100 — the pre-#79 `--accent≡--muted` disease, one token family over. SPEC §164 itself says *"nav activo `sidebar-accent`"* | **Foundation (tokens)**: remap `--sidebar-accent → var(--accent)`, `--sidebar-accent-foreground → var(--primary-soft-foreground)` (both themes; pairs stay R5 via `check:contrast`). Hover inherits the tint (consistent) |
| S2 | Group labels uppercase, letterspaced, tiny muted (`GENERAL`, `AJUSTES`) | `SidebarGroupLabel` = `text-xs font-medium text-muted-foreground`, no uppercase/tracking → renders "General" | **Foundation (sidebar recipe)**: add `uppercase` (+tracking) to `SidebarGroupLabel` — note: sidebar was out of scope in #76; it is in scope here via blocks |
| S3 | Two groups, 6 items, count badge on Mensajes | Hardcoded 1 group × 3 items (`navItems` const), no badges | **Block API**: nav must be data-driven (groups/items/badges props) or the demo forks block source |
| S4 | Count badge: image-5 solid primary pill; image-6 grey secondary | No badge support in block; `Badge secondary` would match image-6 | **Composition** (Badge variant choice) + register the two-render divergence; recommend primary solid pill (image-5) for the demo |
| S5 | Wordmark: blue rounded logo square w/ glyph + "ACME-UI" | Empty `size-6 bg-primary` div + "Acme" | **Demo/Block** (consumer asset + copy) |
| S6 | Footer user card: dark avatar circle, name, email, chevron | Icon-only ghost button w/ avatar "AD" (dropdown) | **Block**: full-width ghost-button user row is composable today; block should ship that recipe |
| S7 | Topbar: breadcrumb `Inicio / Panel·Clientes`; right: wide search trigger (leading icon, "Buscar…", kbd chip right), theme toggle button, avatar | `SidebarTrigger` + separator + breadcrumb (hardcoded "Panel" + *raw pathname segment* as page crumb, e.g. "users") + outline button "Buscar 🔍 ⌘K" (icon trailing, kbd group); no actions extensibility | **Block API**: crumbs + `actions`/search slots; **Demo**: search trigger recipe (leading icon needs FU1/#77 idiomatically, wrapper composition today) |
| S8 | — | Contract says `SidebarInset`; `layout.tsx` hand-rolls an inset `<div>` (docs `ShellDemo` uses real `SidebarInset` — both can't be canonical) | **Block**: unify on `SidebarInset`, fix contract or code |

Aligned in shell: sticky header w/ blur+border (R29), tooltip-collapsed rail
behavior, offcanvas mobile (R30, in real installs), breadcrumb component recipes.

## 3. Dashboard block vs "Panel" (image-5)

| # | Stitch shows | Current block | Classification |
|---|---|---|---|
| DASH-1 | Title "Panel", no description | "Dashboard" + description (PageHeader) | **Demo** copy |
| DASH-2 | KPI card: muted label + small icon top-right; **value + solid delta pill inline** (`€48.230  [+12%]`) | Label + value + solid delta Badge (`success`/`destructive`) — variant aligned — but pill sits in `CardAction` (top-right corner), no icon slot; pill shape `rounded-md` vs Stitch full pill | **Block** (delta inline recipe; `kpis[].icon` API); pill shape = **Composition** (`rounded-full` className, see §5) |
| DASH-3 | Chart card "Ingresos mensuales" + right muted year; **single-hue blue ramp** (light→strong), rounded bars, month labels row, baseline | "Actividad" + description; bars cycle `chart-1..5` rainbow, `rounded-t-sm`, no labels, `h-40` | **Block**: sequential ramp via primary opacity steps (composition; document recipe — categorical chart tokens are the wrong tool here); **Block API**: series → `{label, value}[]` for axis labels |
| DASH-4 | Activity "Actividad reciente" + "Ver todo" link; items: **status dot**, title, meta, relative time right (`hace 12m`…) | "Reciente", title+meta only; data type `{id,title,meta}` has nowhere to put tone/time | **Block API**: `activity[].tone` + `time` label; dots/link = composition (exists) |
| DASH-5 | **"Últimas facturas" table card** (Factura/Cliente/Estado/Fecha/Importe, mono amounts right, "5 recientes" muted header-right) | Section does not exist in the block | **Block**: add optional recent-invoices region (Table + cells compose today; demo data) |
| DASH-6 | — | Skeleton doesn't mirror activity/invoices geometry (R24) | **Block**: extend skeleton with any new region |
| DASH-7 | KPI grid 4-up, chart:activity ≈ 62:38, values tabular | `sm:2 / xl:4` KPI grid; `lg:grid-cols-7` 4+3; `tabular-nums` | **Aligned** |

Docs `DashboardDemo` additionally diverges from `DashboardBlock` (delta under
title, h-32 chart, own skeleton) — see §0.1. Demo should render the block.

## 4. CRUD block vs "Clientes" (image-7) — three-way divergence

The **contract**, the **implementation** and the **render** each describe a
different page. Contract (`crud.md`): toolbar w/ URL filters (R26) + table w/
pagination + **floating bulk bar Nivel 2 bottom-center**. Implementation:
useState filters, footer selection-count + ghost delete, no pagination.
Render: in-card toolbar, **inline selection bar**, pagination footer.

| # | Stitch shows | Current block | Classification |
|---|---|---|---|
| CRUD-1 | Page: "Clientes" + description + primary "+ Nuevo cliente" right | "Usuarios" + "{n} miembros…" + "Invitar usuario" (PageActions) | **Aligned pattern** · Demo copy |
| CRUD-2 | Toolbar **inside card** top: search w/ leading icon, `Estado: Todos` Select, segmented Tabs (Todos/Activos/Pendientes) right | Toolbar row **outside/above** card: bare Input (w-56), role DropdownMenu, conditional "Limpiar" | **Block**: move toolbar into card header region; search icon = wrapper composition today / FU1 #77 idiomatic |
| CRUD-3 | **Select + Tabs both filtering status** (redundant) | DropdownMenu role filter (third mechanism) | **Contradiction** → decision needed (§6) |
| CRUD-4 | **Selection bar**: accent-tinted inline row — "2 seleccionados · Archivar · Eliminar (solid destructive) … Limpiar selección" | Footer text "{n} de {total} seleccionados" + ghost "Eliminar seleccionados"; no archive/clear actions | **Block**: inline bar inside card (primitives exist; `--accent` tint now available post-#79). Replaces contract's floating bar (breaks easily inside nested docs scrollers, §1) → contract must be amended either way |
| CRUD-5 | Headers **UPPERCASE** tracked (`CLIENTE`, `CORREO ELECTRÓNICO`…) | Sentence-case `TableHead` (post-#79) | **Contradiction**: render vs system **and** vs image-5 (sentence-case). System wins — no change; flagged so nobody "fixes" TableHead back |
| CRUD-6 | Avatar initials (pastel circles) + name; email; soft-look **solid** status pills; mono right-aligned total; `…` row actions | Name text only; email muted; **solid badges (aligned)**; no amount column; DropdownMenu ghost icon (aligned recipe) | **Block/Demo**: avatar cell recipe (initials derived from name — no data change); amount column needs optional data field (**Block API** decision) |
| CRUD-7 | Footer: "Mostrando 1–8 de 86 clientes" + Anterior / 1·2·3 / Siguiente (primary active) | Footer = selection count + delete (no pagination) | **Block**: pagination footer (contract already promised it); page state internal-slice or via API |
| CRUD-8 | — | Contract R26 (search/filters/page in URL) vs `useState` only | **Contradiction** (contract ↔ code): implement URL sync or amend contract — decision needed (§6) |
| CRUD-9 | — | `users-table.tsx` demo starts empty | **Demo**: seed mock rows (keep empty as a *state*, not the default) |
| CRUD-10 | — | AlertDialog delete confirm; DataState pending/error/empty dual (R19/R20) | **Aligned** (now on 480px + `--scrim` foundations) |

Registry deps note: adopting Tabs/Select/Avatar in crud requires adding
`tabs`/`select`/`avatar` to the item's `registryDependencies` (currently absent).

## 5. Cross-render contradictions (Stitch vs Stitch / vs system)

1. **Pills are solid in every blocks render** (Pagada/Activo saturated, white
   text; KPI +12% solid) — while kitchen-sink tables (previous audit D6) used
   **soft** pills and the catalogue uses solid `rounded-md`. Reconciliation:
   three usage contexts; blocks = solid + **full-pill shape**. Shape is
   available today via `className="rounded-full"` on solid variants
   (**Composition** — do not change Badge base; catalogue look stays).
2. **Table headers**: image-7 uppercase vs image-5 sentence-case vs shipped
   system sentence-case → system wins (CRUD-5).
3. **Filter duplication** in image-7 (Select + Tabs on same dimension) → pick
   one mechanism (§6).
4. **Count badge**: image-5 primary solid vs image-6 secondary grey → consumer
   variant choice; demo picks image-5.
5. **Bulk bar**: contract floating vs implementation footer vs render inline →
   recommend inline (render) + contract amendment (§6).
6. **Sidebar active** is blue in *both* renders (incl. the "current" one) —
   the neutral `--sidebar-accent` matches **neither** render (S1).

## 6. Decisions needed before the implementation segment

1. **Frame strategy** (§1): height-chain fix (recommend yes) + mobile preview:
   forced-collapse prop vs container queries vs iframe?
2. **Sidebar tokens**: remap `--sidebar-accent(-foreground)` to accent pair (recommend yes — SPEC §164 already implies it), incl. `check:contrast` pairs.
3. **`SidebarGroupLabel` uppercase recipe** (S2) — accept sidebar component change in this segment?
4. **Shell API**: nav groups/items/badges as props? `SiteHeader` crumbs + actions slots? `SidebarInset` unification (S3/S7/S8)?
5. **Dashboard**: KPI icon/delta-inline recipe; chart = sequential ramp + labeled series API; activity `tone`/`time`; add invoices region? (DASH-2…6)
6. **CRUD**: bulk bar inline (recommend) vs floating (contract); status filter = Tabs segmented (recommend) and drop Select, or keep Select only; amount column in block API or demo-only; pagination internal vs controlled; R26 URL state: implement or amend contract (CRUD-2…8).
7. **Demos**: make docs demos render the registry blocks with mock data (delete reimplementations) — recommended; scope: `block-demos` rewrite for dashboard/crud (+ shell composition demo) in implementation segment.

---

## Segment 2 — remaining blocks (master-detail · three-column · settings · auth · empty-first)

### 7. User decisions recorded (segment 1 questions)

1. **Mobile preview**: iframe if it gives simplicity, else forced-collapse.
   → **Decision: iframe preferred** (real viewport breakpoints then work
   unchanged; also makes floating elements behave app-like, §9). Forced
   collapse only as fallback.
2. **Sidebar tokens / group label**: answered from SPEC in §8.
3. **Bulk bar + filters**: answered from SPEC in §9.
4. **Shell data-driven API** (nav groups/items/badges, header crumbs/actions):
   **approved**.
5. **Achievability rule (governs all classifications below)**: everything in
   the renders must be achievable with ACME-UI. Where it is not: determine
   *why*, then decide **framework addition** (own issue) vs **no-go** — and
   for no-go items, the docs demo element carries a **popover explaining the
   detail** on the affected element. Applied in §15.

### 8. Q2 — What does the SPEC say about `--sidebar-accent` and group labels?

- **Tokens**: SPEC §4 token table only *names* the family
  (`sidebar(-foreground, -primary, -accent, -border, -ring…)`, line 81) and
  the shell archetype prescribes *"nav activo `sidebar-accent`"* (§7, line
  164). **No values are pinned.** Current values (`neutral-100` / `neutral-850`)
  mirror the upstream shadcn neutral preset, whose accent is a near-neutral
  light tint with dark slate text — i.e. the standard renders the active item
  **light grey, not blue**. Neither render (not even the "current" one)
  matches that; both show pale-blue bg + blue text/icon.
- **Closest using the standard** (no invented values, R3-safe): remap to the
  existing semantic pair — `--sidebar-accent: var(--accent)`,
  `--sidebar-accent-foreground: var(--primary-soft-foreground)` in both
  themes. Names unchanged; only mappings change (the same class of fix as
  T3 for `--accent` in #79).
- **Group labels**: SPEC is silent. Upstream standard = small sentence-case
  muted label (our current recipe ≈ standard). Stitch uppercase+letterspacing
  is a display choice: closest = add `uppercase tracking-wide` to the
  `SidebarGroupLabel` recipe (still standard tokens) **or** demo-level
  `className`. Recipe change makes it shell-wide (recommend: recipe, it's a
  shell identity trait, and record it in SPEC §7 during implementation).

### 9. Q3 — Which bulk-bar / filter pattern is most logical and spec-attached?

SPEC §7 defines crud as *"PageHeader + toolbar(URL) + Table(estados) +
paginación + **bulk-bar flotante N2**"*; elevation table (line 109) puts
Nivel 2 flotante at the popover tier (z-60, `shadow-md`). **The SPEC
prescribes the floating bar** — the implementation simply hasn't built it
(URL toolbar R26, pagination and floating bar are all missing), and the
Stitch inline bar is the deviation. Most spec-attached path: **implement to
SPEC** (floating Nivel 2 bulk bar + URL-synced toolbar + pagination). The
iframe decision (§7.1) removes the docs-frame objection: inside an iframe,
`fixed bottom-center` behaves exactly like the real app. Stitch's inline bar
remains legitimate *consumer composition* (documented variant), not the
block default. Filters: SPEC prescribes URL-state toolbar without naming a
mechanism; recommend **segmented Tabs as the single status mechanism**
(exists, one control) and drop Stitch's duplicate Select (or repurpose it
for a second dimension). Current role-DropdownMenu becomes the "más filtros"
overflow, not the primary status control.

### 10. Master-detail vs "Facturas" (image-8)

Block skeleton (20rem list + detail, search, DataState, controlled selection)
is aligned; the richness lives in row/detail composition the block can't yet
host because its item type is `{id, title, meta?}` and rows are hard-coded.

| # | Stitch shows | Current | Classification |
|---|---|---|---|
| MD-1 | List header: "Facturas" title + count chip (`6`) | Search input only, no title/count | **Block API**: optional list-header slot/props |
| MD-2 | Search with leading icon | Bare Input | Composition via wrapper today; idiomatic = FU1/#77 |
| MD-3 | Row: mono code + solid status pill (top row), client name, due meta left + mono amount right; selected = `--accent` bg + **left primary bar** | Title + one meta line; selected `bg-accent` (now blue-tinted post-#79 ✓) | **Block API**: `renderItem` slot (row recipe is consumer data); left bar = recipe tweak in block |
| MD-4 | Detail: mono `INV-0042` + solid pill; actions Descargar (outline/download) + Enviar (primary/send) | `renderDetail` slot exists — detail is consumer composition | **Aligned (API)** · Demo composition (all primitives exist) |
| MD-5 | "Facturado a" card w/ divider meta column (emisión/vencimiento) | — | Demo composition (`Card` + grid + `Separator orientation=vertical`) |
| MD-6 | "Conceptos" table (sentence-case heads, right-aligned tabular qty/prices, totals block Subtotal/IVA/Total) | — | Demo composition (`Table` + `font-mono`/`tabular-nums` cells) |
| MD-7 | Activity timeline: icon nodes + vertical connector, datetime mono | — | Demo composition (relative line + circled icons) |
| MD-8 | Selection in `?id=` (SPEC/R26) | Controlled prop; contract assigns URL to consumer adapter | **Aligned** (documented) — demo should wire `useSearchParams` to prove it |

### 11. Three-column vs "Mensajes" (image-9)

Architecture maps cleanly: list = master, thread = detail, right rail =
resources. Everything visible is composable; gaps are slot/parameter gaps.

| # | Stitch shows | Current | Classification |
|---|---|---|---|
| TC-1 | Icon rail (collapsed sidebar) + list (segmented Clientes/Mensajes/Facturas, search w/ icon, avatar/time/unread-dot rows) + chat + resources (~360px) | Rail = shell's collapsed `Sidebar` ✓; list header slot missing (MD-1); resources fixed `16rem`, `xl` only | **Block API**: list-header slot (shared w/ MD); resources width param |
| TC-2 | Chat bubbles: inbound bordered w/ avatar + time inside; outbound `--accent` tinted right-aligned + read double-check; date separator chips | No chat primitives; `renderDetail` slot | **Composition** (divs + `Avatar` + lucide `CheckCheck`/`Paperclip`/`Send` ✓ exist) — no-go as framework primitive; not a gap requiring popover (§15) |
| TC-3 | Composer: attach icon-btn + input + primary Enviar w/ icon | — | Composition ✓ |
| TC-4 | Resources: client card (solid blue avatar, tags: SaaS `secondary`, Enterprise `defaultSoft`, Prioritario outline), attachments (red-tinted file icon square, mono size), invoice history (solid pills), quick actions (outline rows w/ icons) | `renderResources` slot ✓ | **Aligned (API)** · Demo composition; all badge variants used exist post-#79 |
| TC-5 | Selected conversation: `--accent` bg | `bg-accent` selected recipe ✓ (post-#79 tint) | **Aligned** |
| TC-6 | Mobile: resources hidden | Contract: hidden <xl, consumer Sheet | **Aligned** (contract) |

### 12. Settings vs "Ajustes" (image-10)

| # | Stitch shows | Current block | Classification |
|---|---|---|---|
| SET-1 | Sub-nav: Perfil (active accent pill), Cuenta, Notificaciones, Apariencia, Facturación | Anchors: General + Zona de peligro only, hover-only (no active state) | **Block**: section model + active-anchor recipe (`bg-accent`, scrollspy or aria-current) |
| SET-2 | Sections: Perfil (avatar + Cambiar/Eliminar, Nombre/Correo, Rol/Cargo, Bio), Notificaciones (3 Switch rows w/ descriptions), Apariencia (theme picker) | One General card (Nombre/Descripción) + Danger | **Block API**: sections as slots or richer defaults — fields compose with `FormField`/`Switch` ✓ (post-#79 error+hint) |
| SET-3 | Theme picker: 3 selectable preview cards (Claro selected w/ primary ring + check; Oscuro dark preview; Sistema split) | No appearance section | **Composition** (divs; dark preview = dark surfaces) — no `RadioGroup` primitive needed (buttons + `aria-pressed`) |
| SET-4 | "Guardar cambios" primary bottom-right, always visible | Contract-prescribed sticky SaveBar **only when dirty** (+Descartar) — SPEC §7 settings row | **Aligned to SPEC**; Stitch static button = deviation. Keep SaveBar; demo shows it via dirty state |
| SET-5 | Danger zone: pale red surface, title destructive, button right | `border-destructive/40` + AlertDialog confirm (contract-mandated ✓ stronger) | **Aligned**; tint via `bg-destructive/10` composition if wanted |
| SET-6 | Avatar row: bordered pale circle lg + outline "Cambiar avatar" + ghost-danger "Eliminar" | — | Composition (`Avatar` size via className) |

### 13. Auth vs login (image-11)

| # | Stitch shows | Current `AuthBlock` | Classification |
|---|---|---|---|
| AUTH-1 | Brand lockup above card (logo mark + wordmark) | Card only, page canvas `bg-muted/40` | **Block API**: optional `brand` slot (block root is full-canvas `<main>`, demos can't wrap it) |
| AUTH-2 | Left-aligned "Inicia sesión" + desc | Centered "Bienvenido de regreso" | **Block** recipe/copy tweak |
| AUTH-3 | Password w/ eye visibility toggle | Plain password Input | FU1 (#77 InputGroup adornments — already filed); wrapper composition until then |
| AUTH-4 | Recordarme checkbox + "¿Olvidaste…?" link row | Absent | **Block** composition (Checkbox+Label, link Button) — add to login mode |
| AUTH-5 | Divider "o continúa con" (Separator-with-label) | `Separator` ×2 + "o" (aligned pattern, copy differs) | **Aligned** (composition ✓) |
| AUTH-6 | Two OAuth buttons side by side (GitHub, Google) w/ brand icons | Single full-width OAuth button (`onOAuth`) | **Block API**: `providers[]` (label/icon/handler); icons: installed lucide-react has **no `Github`/`Chrome`** (verified) → brand SVGs are consumer assets (**no-go in framework**; popover note if demo shows them, §15) |
| AUTH-7 | Legal line under card w/ links | Absent | Demo/consumer copy composition |
| AUTH-8 | — | `OnboardingBlock` in same file (progressbar machine) | **Aligned** w/ SPEC auth/onboarding row; see EF-2 for the in-shell variant |

### 14. Empty-first vs "Configura tu espacio" (image-12)

| # | Stitch shows | Current | Classification |
|---|---|---|---|
| EF-1 | In-shell page: title + "1 de 3" chip + progress bar | SPEC empty-first = page-level `DataState → Empty max-w-md` ("primer run de cualquier sección") | Render ≠ archetype (see EF-2) |
| EF-2 | Steps card (done/current/pending rows w/ icon states, soft "Completado" pill, primary CTA on current) + dashed import card (Empty icon variant) | Closest system pieces: `OnboardingBlock` (card-canvas progress machine) + `Empty` dashed compositions | **Composition** (all primitives exist) — recommend demo-level composition, **no new archetype** (SPEC §7 count stays); if shown as a demo of "empty-first", docs popover per §7.5 notes it's a composition example, not the archetype |
| EF-3 | Progress segmented feel (bar + "1 de 3" text) | `role=progressbar` in OnboardingBlock ✓ | Aligned pattern |

### 15. Achievability classification (user rule §7.5 applied)

| Render element | Achievable today? | Route |
|---|---|---|
| Search inputs w/ leading icon; password eye toggle | Wrapper composition only | **Framework**: FU1 `InputGroup` (#77, already filed) |
| Solid full-pill status badges | Yes (`rounded-full` className) | Composition |
| Sidebar blue active / uppercase group labels | Token/recipe changes only | **Foundation** (§8) |
| Shell nav data, header slots, crumbs | No (hardcoded) | **Block API** (approved §7.4) |
| KPI icons/delta-inline; chart ramp+labels; activity tone/time; invoices region | Partially (API fields missing) | **Block API** (§3) |
| CRUD floating bulk bar, URL toolbar, pagination | No (missing) | **Block** per SPEC (§9) — inline bar = consumer variant |
| Master list header + `renderItem`; detail compositions | Header/row slots missing; detail ✓ | **Block API** + Demo composition |
| Chat bubbles, composer, date separators | Yes (divs/Avatar/icons) | Composition — **no-go** as primitive (no popover needed; it's built from the system) |
| Settings sections/theme picker | Sections hardcoded | **Block API** + Composition |
| OAuth brand icons (GitHub/Google G) | Icons absent from lucide build | **No-go in framework** (consumer brand assets) → docs popover on demo buttons |
| Setup checklist page (image-12) | Yes (composition) | Demo composition; not a new archetype; popover note if presented as block demo |
| Demo state-switcher bars (StatusControls) | Docs-only chrome | Demo (keep, it's docs affordance — but see §0.1/§6.7: demos should render blocks) |

### 16. Consolidated decisions for the implementation segment

1. **Frame**: docs BlockShell → iframe preview (viewport toggle switches
   iframe width) + height-chain fix (`h-full`, single scrollport); forced
   collapse only if iframe proves unworkable. (§1, §7.1)
2. **Tokens**: `--sidebar-accent(-foreground)` remap to accent pair; verify
   `check:contrast` sidebar pairs. (§8)
3. **Sidebar recipe**: `SidebarGroupLabel` uppercase+tracking (record in SPEC).
4. **Shell API**: data-driven nav (groups/items/badges), header crumbs +
   actions/search slots, `SidebarInset` unification, footer user-card recipe.
5. **Dashboard**: KPI icon + inline delta (solid, rounded-full via block
   recipe), sequential chart ramp + labeled series, activity tone/time,
   optional invoices region, skeleton parity.
6. **CRUD**: implement to SPEC — URL toolbar, pagination footer, floating
   Nivel-2 bulk bar; Tabs segmented as status filter; archive/clear actions;
   avatar-initials cell; amount column optional API; contract's inline-bar
   wording removed (consumer variant documented).
7. **Master-detail**: list-header slot + `renderItem` slot; selected left-bar
   recipe; demo wires `?id=` adapter.
8. **Three-column**: resources width param; otherwise slots already fit —
   demo composition (chat, resources cards).
9. **Settings**: section slots/richer defaults, active-anchor recipe;
   keep SPEC SaveBar + AlertDialog danger.
10. **Auth**: `brand` slot, left-aligned header option, remember/forgot row,
    `providers[]` OAuth API; brand icons = consumer assets.
11. **Empty-first**: no new archetype; setup-checklist as demo composition
    (popover note), archetype unchanged.
12. **Demos**: docs demos render the **registry blocks** with mock data
    (delete reimplementations) inside the shell composition; popover notes
    on no-go demo elements (OAuth brand icons, FU1-dependent adornments
    until #77 lands).
13. **Contracts/registry**: every Block change updates its contract +
    `registryDependencies`; SPEC §7 amended where the audit found drift
    (shell inset, crud bar already SPEC'd, sidebar label recipe).

## 17. Implementation plan (all blocks) — confirmed scope

Order groups foundations → shell → blocks → demos. Each item updates its
contract + `registry.json` deps; token items land in both token files.

### 17.1 Frame (docs only — `block-shell.tsx`, docs routing)
- [ ] Iframe preview: `/docs/blocks/<name>` renders the demo inside an
  `<iframe>` (embed query) at desktop width or `max-w-sm` (mobile toggle);
  real viewport breakpoints apply; theme propagated to the iframe document.
- [ ] Height chain: frame main `min-h-0 flex-1 overflow-hidden`, preview
  surface `h-full`; `ShellLayout` root `h-svh → h-full min-h-0` (single
  scrollport owner inside blocks, R27 restored in docs too).
- [ ] Docs toolbar z-order above block chrome; theme toggle ownership:
  frame toggle drives the iframe theme (one visible control in context).

### 17.2 Foundations (tokens + sidebar recipe)
- [ ] `--sidebar-accent: var(--accent)` and
  `--sidebar-accent-foreground: var(--primary-soft-foreground)` in **both**
  themes, `globals.css` + `base.css` — mapping fix, no new values (R3).
- [ ] Confirm `check:contrast` covers the sidebar-accent pair; add the pair
  if missing (light: deep-blue text on blue-50; dark: blue-400 on dark accent).
- [ ] `SidebarGroupLabel` recipe: `uppercase tracking-wide` (keep
  `text-xs font-medium text-muted-foreground`); record in SPEC §7 shell row.
- [ ] `contracts/sidebar.md` updated (accent pair + label recipe).

### 17.3 Shell block (`blocks/shell/*`)
- [ ] Data-driven nav: `AppSidebar` accepts groups/items/badges (icon, label,
  badge variant) instead of hardcoded `navItems`.
- [ ] Header wordmark area: logo mark + wordmark slots (demo: blue rounded
  square + "ACME-UI").
- [ ] Footer user card recipe (avatar + name + email + chevron trigger
  dropdown) replacing icon-only button.
- [ ] `SiteHeader`: crumbs via props (no raw pathname segment), search
  trigger recipe (leading icon, kbd at right — FU1 wrapper pattern),
  `actions` slot (theme toggle + avatar in demo).
- [ ] Unify on `SidebarInset` (match contract + demo) in `layout.tsx`.

### 17.4 Dashboard block
- [ ] KPI: optional `icon` per item; delta pill **inline next to value**
  (solid variant + `rounded-full`), tabular value kept.
- [ ] Chart: sequential single-hue ramp (primary opacity steps) replacing
  `chart-1..5` cycle; series API `{label, value}[]` w/ month labels row;
  bar radius per render.
- [ ] Activity: `tone` + relative-time fields; status dots; CardAction
  "Ver todo" link recipe.
- [ ] Optional recent-invoices region (table card, mono amounts, solid
  pills) driven by optional data prop.
- [ ] Skeleton parity for chart/activity/invoices (R24).

### 17.5 CRUD block (implement to SPEC §7)
- [ ] Toolbar inside card: search (leading icon), **Tabs segmented** status
  filter; URL state (search/filter/page) via consumer adapter props
  (R26) — block emits state, demo/router wires `useSearchParams`.
- [ ] **Floating bulk bar Nivel 2** (popover tier, `shadow-md`): count,
  Archivar ghost, Eliminar solid destructive, Limpiar selección; no layout
  shift (checklist). Inline bar documented as consumer variant only.
- [ ] Pagination footer: "Mostrando X–Y de Z" + Anterior/páginas/Siguiente.
- [ ] Rows: avatar-initials cell (derived from name), email muted, solid
  status pill `rounded-full`, optional amount column (mono right), row
  `…` DropdownMenu (existing).
- [ ] `users-table.tsx` demo seeded w/ mock rows (empty stays a *state*).
- [ ] registryDeps += `tabs`, `avatar` (and `select` only if retained).

### 17.6 Master-detail block
- [ ] List-header slot (title + count chip) above search.
- [ ] `renderItem(item, { selected })` slot; default row gains leading-bar
  selected recipe (`border-primary` bar + `bg-accent`).
- [ ] Demo: invoice list/detail composition (conceptos table, totals,
  timeline) + `?id=` adapter wiring.

### 17.7 Three-column block
- [ ] Resources column width parameter (default wider than 16rem).
- [ ] Demo: messaging composition (rail = collapsed shell sidebar,
  conversation list w/ segmented tabs + unread dots, bubbles, composer,
  resources cards) — no new primitives.

### 17.8 Settings block
- [ ] Section model: nav items w/ active state (`bg-accent`, aria-current)
  for Perfil/Cuenta/Notificaciones/Apariencia/Facturación + danger anchor.
- [ ] Sections: profile (avatar row, name/email, role, bio), notifications
  (Switch rows w/ descriptions), appearance (theme picker cards w/ preview
  miniatures, `aria-pressed`).
- [ ] Keep SPEC SaveBar (sticky, dirty-only) + AlertDialog danger; danger
  card tint option (`bg-destructive/10`).

### 17.9 Auth block
- [ ] `brand` slot above card; header alignment matches render (left) —
  keep centered as prop option.
- [ ] Login row: Recordarme (Checkbox) + forgot-password link.
- [ ] OAuth: `providers[]` API (label, icon node, onClick) rendered 2-up;
  brand icons are consumer assets (no-go in framework).
- [ ] Legal line slot under card (demo copy).
- [ ] Password visibility toggle rides FU1/#77 (wrapper until then).

### 17.10 Empty-first block
- [ ] No archetype change. Docs demo adds setup-checklist composition
  (progress + steps card + dashed import Empty) w/ popover note
  "composición de ejemplo — no es el arquetipo empty-first".

### 17.11 Docs demos (all blocks)
- [ ] Delete reimplementations; demos render **registry blocks** w/ mock
  data from `@/lib/mock-data`, composed inside the shell (sidebar+header)
  as consumers install them.
- [ ] StatusControls (pending/error/success switcher) retained as docs
  affordance, visually de-emphasized vs block chrome.
- [ ] Popover notes on no-go/demo-only elements (OAuth brand icons,
  FU1-dependent adornments until #77, setup checklist).

### 17.12 Contracts, SPEC, registry, verification
- [ ] Contracts updated: shell, dashboard, crud, master-detail,
  three-column, settings, auth, empty-first, sidebar (+ theme-base if
  token list changes — mappings only, no new tokens).
- [ ] SPEC §7: shell label recipe + inset note; crud already SPEC'd
  (implementation catches up, no SPEC change for bulk bar).
- [ ] `registry.json` deps for blocks (tabs/avatar/select as applicable);
  changeset(s) per PR.
- [ ] Gates: `pnpm verify` green per PR; contrast recomputed for remapped
  sidebar pair; drift zero after syncs.

### Suggested PR slicing (one issue per PR)
1. Frame (iframe+height) + sidebar tokens/label + shell API.
2. Dashboard + CRUD (SPEC alignment).
3. Master-detail + three-column.
4. Settings + auth + empty-first demo notes + demos unification.


