# ACME-UI — Stitch sequential prompts

> **Exploration/reference artifact.** These prompts are visual inputs for Stitch
> design explorations, not the production design system or acceptance proof.
> The canonical design system lives in `packages/tokens/globals.css`,
> `packages/registry/` and `SPEC.md`.

## How to use this file

1. Use Prompt 0 (master brief) to create a new Stitch project with the
   shared ACME-UI landing foundation. Prompt 0 is sourced from `DESIGN.md` by
   `design-system/preview/stitch.mjs`.
2. Add **Prompt 1** to the same project, one prompt at a time, in order. Do not
   paste all prompts together.
3. Current scope: **Web / desktop at 1440 px only**. Do not generate mobile or
   tablet frames in this pass.
4. Stitch output is a proposal to review. Interfaces in the hero must reference
   the real ACME-UI block screenshots under `docs/design/landing/`, not invented
   screens.
5. Keep Spanish UI copy, the light editorial direction and the restrained
   blue/violet lighting consistent across prompts.

---

## PROMPT 0 — Master style + landing foundation

See `design-system/DESIGN.md` (the script sources Prompt 0 from that file).

---

## PROMPT 1 — Landing hero (desktop only)

In the same ACME-UI Stitch project, using the master style and landing
foundation from Prompt 0, create only the **landing hero** at 1440 px desktop.

### Uploaded reference screens

The workflow uploads these reference images as image screens in the project
before this prompt is sent. Treat them as visual context for this generation:

- `ref:hero-mood` — use ONLY for three-window composition, overlap balance,
  lighting, reflections and mood. **Do not copy its AI-generated interfaces,
  metrics, charts, navigation content or claims.** Replace them with the real
  ACME-UI blocks below.
- `ref:block-dashboard-light` — real ACME-UI Dashboard; use it for the center
  window.
- `ref:block-master-detail-light` — real ACME-UI Master-Detail; candidate for
  the left window.
- `ref:block-crud-light` — real ACME-UI CRUD; alternative candidate for the
  left window.
- `ref:block-settings-light` — real ACME-UI Settings; use it for the right
  window.
- `ref:logo-light` — ACME-UI logo/brand reference for the header/brand lockup;
  use it as brand context rather than inventing a different logo.

Other uploaded references (`ref:block-*-dark`, `ref:logo-dark`) are for future
dark-theme passes and are not the target for this light editorial hero.

### Composition

Create a premium editorial hero with two balanced zones:

- **Left/primary text zone:** eyebrow, headline, supporting copy and CTAs.
- **Right/visual zone:** a three-browser-window composition showing real ACME-UI
  application blocks.

The three overlapping browser windows are the signature visual:

- **Center: Dashboard** — largest, most prominent window, facing forward. It is
  the hero's visual anchor.
- **Left: Master-Detail or CRUD** — slightly behind the Dashboard, angled
  subtly, providing breadth and depth.
- **Right: Settings** — behind the Dashboard on the other side, providing depth
  and completing the triptych.
- Keep the central Dashboard clearly dominant; side windows must not compete
  with it.
- Windows overlap naturally with soft shadows and subtle reflections. Browser
  chrome is minimal and refined: restrained top bar, URL/title slot or subtle
  window control dots, crisp border, `xl` container radius (16 px).

Use the real ACME-UI block screenshots as interface reference:

- `docs/design/landing/blocks-dashboard-light.png`
- `docs/design/landing/blocks-master-detail-light.png`
- `docs/design/landing/blocks-settings-light.png`
- `docs/design/landing/blocks-crud-light.png`

Use the dark variants only if a dark-theme treatment is explicitly requested in
a later pass. Do not invent new dashboard charts, metrics, menus, settings,
customers or features beyond those screenshots.

### Background and lighting

- Sophisticated **light editorial background** (near-white/soft neutral).
- Electric blue and violet light trails, soft atmospheric glow, subtle
  reflections and soft shadows **behind** the windows.
- The lighting must not cover or tint the interface content inside the windows.
- Keep it restrained and premium: no dark neon/gaming look, no heavy glass
  cards, no purple gradient panels, no floating glow blobs in front of content.
- Optional very subtle grid/noise texture in the background if it stays quiet
  and does not compete with typography.

### Typography and copy

Use an editorial serif for the hero headline and the clean sans (Inter) for
navigation, descriptions, badges and controls.

- Eyebrow (Spanish, small metadata): **“Fundamentos para aplicaciones completas”**
- Headline (editorial serif, 56–64 px desktop):
  **“Construye aplicaciones completas. No empieces desde cero.”**
  You may break the headline across two or three lines for editorial rhythm.
- Supporting copy (clean sans, 17–18 px, max-width ~52ch):
  **“ACME-UI te proporciona los componentes, patrones de aplicación y fundamentos de diseño para construir productos modernos con consistencia. Código fuente en tu repositorio, adaptable a tu arquitectura y a tu marca.”**
- Capability tags (small, restrained, not pill spam): **Componentes**, **Bloques
  de aplicación**, **Tokens semánticos**, **Contratos**.
- Primary CTA: **“Explorar bloques”**
- Secondary CTA: **“Cómo empezar”**

Do not use generic badge/icon-card decoration or claims like “WCAG AAA
contrast”, “WAI-ARIA 1.2 compliant”, “Zero vendor lock-in” or “production-ready”.

### Navigation and footer context

- Include the landing navigation from Prompt 0 (brand lockup at left, real
  navigation links, theme/search actions at right). Do not invent extra
  destinations.
- The hero sits below the navigation with generous top/bottom breathing room and
  clear separation from the next section.
- Do not generate the rest of the landing page in this prompt.

### Output

One desktop 1440 px hero frame with the editorial typography, three-window
application composition, restrained blue/violet lighting behind the windows and
the exact hero copy above. Static design mock only; do not wire real APIs or
invent interactions.

---

## PROMPT 2 — Landing hero v2 (secondary: gradient chrome + richer background)

In the same ACME-UI Stitch project, create a **secondary / alternate version**
of the landing hero at 1440 px desktop. Keep the positioning, editorial
typography and exact hero copy from Prompt 1, but make this variant visibly
richer in its browser-window chrome and hero background.

### Uploaded reference screens

Use these uploaded reference screens as generation context:

- `ref:hero-mood` — use for three-window composition, overlap balance, gradient
  chrome treatment, lighting, reflections and mood. **Do not copy its
  AI-generated interfaces, metrics, charts, navigation content or claims.**
- `ref:block-dashboard-light` — real ACME-UI Dashboard; use it for the center
  window.
- `ref:block-master-detail-light` — real ACME-UI Master-Detail; use it for the
  left window.
- `ref:block-three-column-light` — real ACME-UI Three-Column block; use it for
  the right window.
- `ref:logo-light` — ACME-UI logo/brand reference for the compact header
  lockup; use it as brand context rather than inventing a different logo.

### Composition

Keep the two-zone editorial hero (headline/CTA copy + three-window application
composition) and build the triptych from exactly these real blocks:

- **Center: Dashboard** — largest, most prominent window, facing forward.
- **Left: Master-Detail** — slightly behind the Dashboard, angled subtly.
- **Right: Three-Column** — slightly behind the Dashboard on the opposite side,
  angled subtly to complete the triptych.
- Keep Dashboard visually dominant; side windows provide breadth and depth.
- Preserve the real interface content of each block screenshot; do not invent
  new metrics, rows, columns or settings beyond the reference screenshots.

### Gradient chrome (as in the hero sample)

Give the browser windows a refined **gradient chrome** treatment inspired by
the hero sample:

- Use the ACME-UI brand blue → indigo → violet gradient on window chrome
  details: subtle gradient frame/border edges, top-bar sheen, thin gradient
  rules or edge highlights, and restrained reflections.
- Keep the chrome thin and premium; the gradient must frame the windows, never
  wash over or tint the real interface content inside them.
- Use soft shadow depth and a subtle gradient glow/reflection around the outer
  window edges to make the three windows feel cohesive.

### Compact logo lockup

- **Reduce the whitespace around the logo**: make the header brand lockup
  compact and tight — logo mark and wordmark close together, minimal padding
  and gap, no oversized empty box or floating whitespace around the logo.
- Keep the navigation aligned and balanced with the tighter brand lockup; do
  not add invented destinations.

### Richer hero background (as in the demo image)

- **Enrich the hero background** beyond a flat light canvas, inspired by the
  demo image: layered electric blue and violet light trails, soft radial
  glows, subtle diagonal light beams, restrained reflections and depth.
- Keep the overall direction a sophisticated **light editorial** background,
  not dark neon or a gaming product. Lighting stays behind the windows and
  typography, never over the interface content.
- Add subtle depth texture (very quiet grid/noise or gradient mesh) if it
  supports the atmosphere without competing with text.
- Keep copy legible and maintain the editorial serif headline + clean sans UI.

### Copy and output

Use this exact Spanish copy, typography and claim rules (self-contained for this
generation):

- Editorial serif headline + clean sans-serif (Inter) for navigation,
  descriptions, badges and controls; Spanish UI.
- Eyebrow (small metadata): **“Fundamentos para aplicaciones completas”**
- Headline (editorial serif, 56–64 px desktop):
  **“Construye aplicaciones completas. No empieces desde cero.”** (may break
  across two or three lines for editorial rhythm)
- Supporting copy (clean sans, 17–18 px, max-width ~52ch):
  **“ACME-UI te proporciona los componentes, patrones de aplicación y fundamentos de diseño para construir productos modernos con consistencia. Código fuente en tu repositorio, adaptable a tu arquitectura y a tu marca.”**
- Capability tags (small, restrained, not pill spam): **Componentes**, **Bloques
  de aplicación**, **Tokens semánticos**, **Contratos**.
- Primary CTA: **“Explorar bloques”**
- Secondary CTA: **“Cómo empezar”**
- Do not use generic badge/icon-card decoration or claims like “WCAG AAA
  contrast”, “WAI-ARIA 1.2 compliant”, “Zero vendor lock-in” or “production-ready”.

Generate one desktop 1440 px secondary hero frame. Static design mock only; do
not generate mobile frames or wire real APIs.

---

## Future prompts

Add numbered prompts here as new sections are requested (application blocks
showcase, component ecosystem, foundations, developer workflow, final CTA,
inner pages). Update `design-system/preview/manifest.mjs` and `maxPromptNumber`
in the same change so the workflow can select them.
