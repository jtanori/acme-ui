# ACME-UI — Stitch master design specification

> **Exploration/reference artifact.** This is a Stitch-facing design brief, not
> the production design system or an acceptance proof. Canonical tokens live in
> `packages/tokens/globals.css`; components, blocks and contracts live in
> `packages/registry/`. Stitch output is a design proposal to review, not UI to
> copy blindly.

> **Prompt 0 / master brief.** Paste this file into Stitch to create a new
> project. It defines the visual system and shared landing foundation only. The
> numbered prompts in `STITCH-PROMPTS.md` add one screen or section at a time in
> the same project.

## 1. Product and task

ACME-UI is a **foundation for building complete, consistent applications**, not
just a collection of UI components. It provides semantic design tokens, themes,
accessible components, contracts, state handling and production-oriented
application blocks (Dashboard, CRUD, Master-Detail, Settings) whose source code
lives in the consumer's repository.

The first design task is the **landing hero** (Prompt 1) for ACME-UI. It must
immediately communicate that ACME-UI gives developers a head start on building
complete applications.

Current scope is **desktop-only (1440 px Web)**. Do not generate mobile or tablet
frames in this pass.

## 2. Visual direction — Editorial Technical Sophistication

The landing should feel like a sophisticated product company, not a generic
component library or a dark neon gaming product.

- **Light editorial background** as the primary canvas, with generous
  whitespace, strong typographic hierarchy and deliberate composition.
- **Editorial serif** for the display headline, paired with a **clean sans** for
  navigation, descriptions and controls.
- **Restrained electric blue and violet illumination** — light trails, subtle
  reflections and soft shadows — used as atmosphere, not decoration over
  content.
- **Real application interfaces** presented as overlapping browser windows.
  The interfaces must be real ACME-UI blocks, not AI-invented dashboards.
- **Technical precision:** crisp borders, clear alignment, controlled radii,
  restrained shadows, no gratuitous gradients or icon confetti.
- Dark theme must remain coherent, but the primary hero concept is light
  editorial.

Do not use dark-mode neon, cyberpunk styling, glassmorphism everywhere, generic
purple SaaS gradients, or invented product screenshots.

## 3. Semantic tokens and surface rules

Production implementation uses ACME-UI semantic tokens only (R1–R3); raw hex
values below are design targets for Stitch, not permission to hardcode colors in
components.

Suggested target values (after the visual-coherence pass):

| Role | Light | Dark |
| --- | --- | --- |
| Canvas / `background` | `#F0F2F5` | `#04060B` |
| Card / surface | `#FFFFFF` | `#0D111B` |
| Popover / elevated | `#FFFFFF` | `#13161D` |
| Muted surface | `#EBEEF5` | `#13161D` |
| Secondary | `#EBEEF5` | `#161B24` |
| Primary | `#3061EF` | `#4B82FF` |
| Primary foreground | `#FFFFFF` | `#04060B` |
| Accent | `#E5EBF9` | `#1C2235` |
| Border | `#DBDEE5` | `rgba(255,255,255,0.12)` |
| Muted foreground | `#5E636F` | `#898F9C` |
| Foreground | `#0D111B` | `#F0F2F5` |
| Success / Warning / Info | existing semantic `success` / `warning` / `info` roles | same roles remapped |

Blue/violet lighting accents may use the existing brand families:

- Indigo `#6366F1`
- Violet `#7C49E3` (dark `#A584FF`)
- Primary blue `#3061EF` (dark `#4B82FF`)

Lighting must stay **behind** the interface windows and at low opacity; it must
never wash over the content inside the screenshots.

### Radius scale

Use the coherent nesting scale from the visual-coherence pass:

- `xs` 4 px — chips / tiny elements
- `sm` 6 px — small controls
- `md` 8 px — controls
- `lg` 12 px — surfaces / cards
- `xl` 16 px — containers / browser frames
- `full` — avatars / segmented controls only where already canonical

Do not use arbitrary `rounded-[...]` classes in production. Browser-window
frames in the hero may use the `xl` container radius (16 px).

### Elevation

- Light: subtle tinted shadows plus visible tonal separation; windows lift from
  the canvas with soft depth.
- Dark: depth comes from brighter surfaces and borders; ambient shadows stay
  restrained.
- Popovers feel more elevated than cards; modals use distinct surfaces and
  scrims.

## 4. Typography

- **Display / hero headline:** editorial serif, high contrast, elegant and
  confident. Candidate faces: **Instrument Serif**, **Newsreader**, or
  **Fraunces**. Use one consistently.
- **Navigation, descriptions, controls:** clean sans — **Inter** (with system
  sans fallback).
- **Code, metadata labels, version strings:** JetBrains Mono only where
  appropriate; do not make code/monospace the visual voice of the page.

Suggested landing scale:

| Element | Desktop treatment |
| --- | --- |
| Hero heading | 56–64 px / 700 or regular editorial serif with tight leading |
| Section headings | 32–40 px / 700 |
| Feature headings | 17–19 px / 600 |
| Body introduction | 17–18 px / 400 |
| Body descriptions | 15–16 px / 400 |
| Metadata / eyebrows | 12–13 px / 500 |

The implementation must actually load the selected fonts (declaring a font stack
alone is not enough).

## 5. Landing foundation (shared across prompts)

### Navigation

- Reuse ACME-UI `NavbarBlock` structure: brand at left, inline navigation,
  theme/search/actions at right.
- Brand lockup: ACME-UI mark/logo + wordmark; version string may appear as a
  quiet monospace label if it does not compete with navigation.
- Navigation items reflect real destinations only. Do not invent links.
- Light editorial surface; avoid a heavy floating glass bar.

### Footer

- Reuse ACME-UI `FooterBlock` structure: brand + tagline + link columns +
  legal/social rows.
- Keep the tagline about tokens, contracts and application foundations; avoid
  unverified production-readiness or compliance claims.

### Hero visual system

- Three overlapping **browser windows** with restrained chrome (minimal top bar,
  subtle dots/URL slot, crisp 1 px border, soft shadow).
- Center window: **Dashboard**, largest and most prominent, facing forward.
- Left window: **Master-Detail** or **CRUD**, slightly behind and angled.
- Right window: **Settings**, behind, providing depth.
- Lighting: blue/violet light trails and soft glow **behind** the windows; a
  subtle reflection/ambient shadow where windows overlap. Keep the interface
  interior untouched.
- Use the real ACME-UI block screenshots from `docs/design/landing/` as interface
  reference. Do not invent charts, metrics, menu items or settings that are not
  in those screens.

### Copy rules

- Spanish UI copy, clear and confident, no technical jargon for its own sake.
- Do not claim unverified things: no blanket “WCAG AAA contrast”, no
  “WAI-ARIA 1.2 compliant”, no “zero vendor lock-in”, no “production-ready”
  unless explicitly part of an accepted scope.
- Do not invent metrics, endpoints, customers, features or integrations.
- Use “bloques de aplicación”, not “plantillas completas” or “bloques listos
  para producción”.

### Reference assets

Use these committed references (the workflow uploads uploadable assets to the
Stitch project as image screens and records their stable titles/IDs):

- `ref:hero-mood` / `docs/design/landing-hero-reference.png` — composition,
  lighting and mood reference **only** (concept image; not final UI and not an
  interface source).
- `ref:block-dashboard-{light,dark}` — real Dashboard block screenshot.
- `ref:block-master-detail-{light,dark}` — real Master-Detail block screenshot.
- `ref:block-three-column-{light,dark}` — real Three-Column block screenshot.
- `ref:block-settings-{light,dark}` — real Settings block screenshot.
- `ref:block-crud-{light,dark}` — real CRUD block screenshot.
- `ref:logo-{light,dark}` — proposed logo assets for brand context; the final
  implementation applies the exact brand asset.

For the light editorial hero, use the light block references and `ref:logo-light`.
Other uploaded references remain available for future dark-theme prompts.

## 6. Output for Prompt 0

Generate only the master visual system and shared landing foundation (navigation
treatment, background/lighting atmosphere, typography, browser-window chrome and
surface styles) at 1440 px. Put a neutral content placeholder in the hero area;
do not generate the final hero composition yet. Prompt 1 creates the hero.
