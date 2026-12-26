# Stitch Home Audit — landing (`apps/docs/app/page.tsx`) vs Stitch proposal (image-13)

Method: line-by-line diff of the Stitch screenshot against the current home
(`apps/docs/app/page.tsx`, 7 sections) and verified facts (site version,
registry items, docs top-nav, sandbox implementation, deploy target).
Same exercise format as `docs/stitch-blocks-audit.md` and
`docs/stitch-kitchen-sink-audit.md`: established / rescuable / invented.

## 0. Root finding: Stitch did not diverge — it mirrored the current home

Unusually for these exercises, the proposal is structurally almost identical
to the shipped home: same navbar concept, same H1, same install copy-box,
same hero deploy card, same 4-pillar grid, same sandbox, same 2×2 blocks
showcase, same final CTA headline, same footer line. The differences are
not architecture — they are (a) invented specifics, (b) copy/layout polish,
and (c) two real gaps in the current home that the mock accidentally exposes
(no ⌘K search in the home navbar; blocks showcase still handcrafted mocks).

Current home sections (page.tsx comments 1–7):
1. NAVBAR · 2. HERO · 3. BENTO GRID (4 pilares) · 4. SANDBOX · 5. BLOCK PREVIEWS · 6. INSTALL CTA · 7. FOOTER

## 1. Navbar

| | Current | Stitch | Verdict |
|---|---|---|---|
| Logo | `A` tile + ACME-UI + `v{siteData.version}` under wordmark | `A` tile + ACME-UI only | Established; Stitch drops the version line (real version: `1.0.0` in `lib/generated/site.json`) |
| Links | Componentes · Bloques · Tokens · Documentación | Documentación · Componentes · Bloques · **Precios** | **Precios invented** — no route, no page. Current order fine |
| Search | — (none on home) | "Buscar componentes" ⌘K box | **Real gap exposed**: docs top-nav already ships this (`top-nav.tsx`, ⌘K dialog, placeholder "Buscar componentes, bloques y docs…"). Home navbar lacking it is a genuine inconsistency — rescuable by reuse |
| Right cluster | ThemeToggle + GitHub (`ExternalLink`) + `Empezar` → /docs | GitHub + theme icons + `Comenzar` | Equivalent; copy either way |

## 2. Hero

- **H1 identical**: "Un sistema de diseño que **es tuyo**" with brand gradient. Established.
- **Pill differs**: current "Tokens OKLCH | Radix UI Primitives" (factual stack claim) vs Stitch "v2.4.8 • Nuevo". **Version invented** — real version is `1.0.0`. If a version pill is wanted it must render the real one.
- **Subcopy**: current leads with counts ("30 componentes UI artesanales y 8 bloques… compatibles con el CLI de shadcn"); Stitch leads with benefits ("Componentes accesibles, limpios y personalizables… Copia el código fuente directamente…"). Both true; Stitch reads cleaner, current carries the shadcn-CLI compatibility fact (a real differentiator). Merge candidate.
- **CTAs**: current "Explorar componentes" (→ /docs/components) + "Documentación" (outline) vs Stitch "Comenzar" + "Explorar componentes". Current primary destination is more specific; "Comenzar" is ambiguous. Keep current pattern.
- **Install box**: same copy-button pattern, **different command**. Current: `npx shadcn@latest add <registry item url>` (matches README). Stitch: `npx acme-ui@latest init`. **Invented and harmful** — there is no `acme-ui` CLI package (`packages/` = registry + tokens only); the copied command would fail for every visitor. Hard no-go.

## 3. Hero card ("Despliegue en producción") — invented in both versions

Both homes render a fake deploy-status card. Current: `acme-production-eu` / `edge-cluster-04`, Latencia P95 18ms, Disponibilidad 99.99%, 4.820 req/s, buttons Métricas/Desplegar. Stitch: `acme-ui-docs.vercel.app`, Latencia P95 18ms (kept!), Uptime 99.98%, Bundle 4.2kB, and two Switch rows (Protección de ramas on / Caché en el borde off).

Verified facts: real deploy target is **Railway** (`railway.json` + Dockerfile), not Vercel; none of the metrics exist anywhere in the repo. So Stitch only swaps one fabrication for another (and gets the platform wrong). The Switch-row composition is nicer (real interactive primitive vs static buttons), but the content is off-topic for a design-system landing and unfalsifiable. Options: (a) replace with a real, verifiable showcase built from registry facts (40 items · 30 components · 8 blocks · version 1.0.0) reusing the same card anatomy, (b) turn it into an honest labeled demo composition. Keeping invented ops metrics as if real is the one thing both versions share and the weakest point of the hero. Decision needed (§9).

## 4. Pillars ("Arquitectura diseñada…" vs "Diseñado para la velocidad y el control")

Same 4-card grid, different framing:

| Current | Stitch | Note |
|---|---|---|
| Copia y pega el código (note: Zero vendor lock-in) | Personalizable | Same idea, Stitch title clearer |
| Tokens semánticos OKLCH (note: WCAG AAA contrast) | Tokens CSS | Current names the technology (OKLCH is a differentiator); Stitch generic |
| Accesibilidad Radix UI (note: WAI-ARIA 1.2 compliant) | Accesible por defecto | Same pillar; current names Radix |
| 8 Bloques de aplicación (note: Composición modular) | Cero dependencias | **Different pillar**: Stitch trades the blocks proof-point for a dependencies claim |

Current cards carry mono proof-point notes (CheckCircle2 + note); Stitch drops them — cleaner but emptier. Stitch section headers are left-aligned with airier rhythm (also true for sandbox/blocks sections); current centers them. Layout taste call, cheap to adopt. Icons: Stitch's glyph set (paper-plane for accessibility) is semantically off; current Lucide mapping (Code2/Layers/ShieldCheck/LayoutGrid) is better. Copy merge candidate: Stitch titles + current proof notes, keep "8 Bloques" (it is a countable fact).

## 5. Sandbox — already established (#94)

Stitch's mock (VARIANTE Primary · TAMAÑO Mediano (md) selects, "Button.tsx" label, Vista previa/Código tabs at top-right, Button "Guardar cambios" in preview) **is** the shipped `ComponentSandbox`: selectable component Select, dynamic prop controls bar ("Controlador de Estado"), preview/code toggle, file label footer. Nothing to build — at most header alignment (Stitch left-aligns title + tabs right; current centers the section header). Established, keep.

## 6. Blocks showcase — same root cause as the blocks audit

Current: 4 featured (dashboard, crud, master-detail, settings) rendered as **handcrafted mini-mocks** (`BlockPreview` divs) — i.e. the home still reimplements blocks instead of rendering them, the exact root cause fixed in docs demos in segment 4 (PR #92). Stitch does the same thing with different picks: Autenticación (login mock — real block: auth), Tabla de datos (crud mock), Configuración (settings notifications mock), and **Precios (pricing cards — no such block in the registry; invented)**.

Rescue: replace handcrafted previews with real embeds (iframe pattern now standard: BlockDemo + embed route, segment 1/4). Featured-set is a decision: current 4 vs Stitch-flavored (swap master-detail → auth). Precios card is a no-go unless a pricing block is ever scoped (it is not in §17 plan).

## 7. Install CTA (final) — headline identical, command differs again

"Empieza a construir en minutos" is verbatim in both. Stitch subcopy ("Inicializa ACME-UI en tu proyecto con un solo comando…") again leans on the invented `acme-ui init` command — same hard no-go as §2. Stitch shows one primary button ("Comenzar →"); current shows two (Ver Documentación / Explorar los 30 componentes). Trivial copy call.

## 8. Footer

Brand + "© 2025 ACME-UI. Todos los derechos reservados." identical (both stale: today is 2026-12-25 — minor, fix to dynamic year while touching). Links differ: current Docs/Componentes/Bloques/Tokens/Reglas — **all real routes**; Stitch Documentación/Componentes/Bloques/**Privacidad/Términos — no such pages**. No-go. Stitch also renames "Docs" → "Documentación" (cosmetic).

## 9. Classification + decisions needed

**Established (Stitch = current, keep)**: overall structure; H1 + gradient; install copy-box pattern; 4-pillar grid; sandbox with tabs + variant/size controls (#94); 2×2 blocks showcase concept; final CTA headline; footer anatomy.

**Invented / no-go**: version pill `v2.4.8` (real: 1.0.0) · `npx acme-ui@latest init` (no such CLI; breaks copy-paste) · Precios nav link + Precios block card (no route/block) · Privacidad/Términos footer links (no pages) · `acme-ui-docs.vercel.app` + 99.98% / 4.2kB / "34 regiones" (deploy is Railway; metrics fabricated).

**Rescuable**: ⌘K search in home navbar (reuse docs top-nav) · left-aligned section headers/airier rhythm · pillar copy merge (Stitch titles + current proof notes) · hero card Switch composition (only with honest content) · blocks showcase via real embeds instead of mocks (current home's own debt, Stitch or not).

**Current-home debt the exercise exposes (independent of Stitch)**: handcrafted `BlockPreview` mocks (§6) · fabricated deploy metrics presented as real (§3) · hardcoded © 2025 (§8) · no ⌘K search on home (§1).

Decisions for the implementation segment:
1. Hero card content: real registry-facts showcase vs labeled demo composition vs remove card?
2. Blocks showcase: real iframe embeds + which 4 featured (keep current set, or swap master-detail → auth)?
3. Home navbar: add ⌘K search reusing docs top-nav?
4. Pillars: adopt Stitch titles with current proof notes? Keep "8 Bloques" pillar?
5. Section headers: left-align (Stitch) vs centered (current)?

## 10. Implementation plan (approved + registry-URL amendment)

User-approved scope (audit decisions resolved as proposed), plus one addition:
the registry base URL must come from an env secret with the public default as
fallback when unset (local / CI / Arena sandbox).

1. **Home navbar search (§1 rescue)**: extract the docs top-nav search
   (⌘K trigger + Dialog + catalog filtering) verbatim into
   `components/docs/docs-search.tsx` (`DocsSearch` + exported `SEARCH_ITEMS`);
   `top-nav.tsx` imports it (breadcrumbs keep using `SEARCH_ITEMS`); the home
   navbar renders it. No behavior change in docs.
2. **Hero (§2–§3)**: merged subcopy (Stitch benefit lead + shadcn-CLI fact);
   deploy card replaced by a "Registry en vivo" card with the same anatomy but
   real content — header domain derived from the resolved registry URL,
   version badge from `site.json` (1.0.0), stats 30 componentes / 8 bloques /
   40 items, a functional dark-mode `Switch` (next-themes) and an OKLCH tokens
   fact row. Pill/H1/CTAs/install command unchanged.
3. **Pillars (§4)**: titles "Personalizable" (new SlidersHorizontal icon +
   Stitch description, proof note kept) and "Accesible por defecto" (proof
   note kept); Tokens and 8 Bloques pillars unchanged; section H2 becomes
   "Diseñado para la velocidad y el control".
4. **Section headers (§5)**: pillars + sandbox headers left-aligned;
   sandbox H2/subcopy adopt Stitch wording. Sandbox component untouched.
5. **Blocks showcase (§6)**: handcrafted `BlockPreview` mocks deleted; each
   featured card (dashboard/crud/master-detail/settings — current set kept)
   iframes the real embed route with theme propagation. Parent document keeps
   exactly one `<h1>`.
6. **Footer (§8)**: dynamic year; "Docs" renamed "Documentación" for navbar
   consistency. Links unchanged (all real routes).
7. **Registry URL from secret (user addition)**: precedence
   `REGISTRY_URL` (server-only secret, read in RSC via
   `getServerRegistryUrl()`) > `NEXT_PUBLIC_REGISTRY_URL` > default
   `https://ui.acme.dev`. Home becomes a server wrapper passing
   `registryBaseUrl` to the client landing component; `BlockShell` receives
   the same prop from the docs layout; contract pages canonicalize against
   the server-resolved URL. `.env.example` documents both variables.
   When the secret is unset (local/Arena) the default applies — verified by
   smoke with and without `REGISTRY_URL` set.

Files: `app/page.tsx` (server wrapper), new `components/home/landing-page.tsx`,
new `components/docs/docs-search.tsx`, `components/docs/top-nav.tsx`,
`components/docs/block-shell.tsx`, `app/docs/[[...slug]]/layout.tsx` +
`page.tsx` (canonicalize), `lib/config.ts`, `.env.example`, this audit.
No registry/contracts changes → no changeset. Gates: types (docs + blocks),
leakage strict, styles; dev smokes for `/` and `/docs/components`; CI verify
as final authority (local build blocked by sandbox font fetch).
