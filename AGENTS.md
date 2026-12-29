# AGENTS.md — notes for coding agents working in this repository

## What this repo is

ACME-UI: design system specification + shadcn-compatible registry
(Tailwind v4 · Radix UI · CVA · React 19 · TypeScript).

- **`packages/tokens/globals.css`** — visual source of truth (OKLCH 3-layer
  tokens, light + dark, elevation, motion, z-tiers).
- **`packages/registry/`** — components (`components/ui/*.tsx`), blocks
  (`blocks/*/*.tsx`), contracts (`contracts/*.md`), `registry.json` (61 items)
  and build/validation scripts.
- **`apps/docs/`** — Next.js docs site and registry host. It is the
  **consumer zero**: it installs itself from the registry via `pnpm docs:sync`.
  Files in `apps/docs/components/ui/`, `apps/docs/lib/utils.ts` and
  `apps/docs/app/tokens.generated.css` are **generated and gitignored** —
  never edit them by hand. Edit the source in `packages/registry` or
  `packages/tokens` and re-run `pnpm docs:sync`.
- **`SPEC.md`** — 36 inviolable rules (R1–R36). The source of truth. If code
  and spec disagree, the code is wrong.
- **`docs/definition-of-done.md`** — closure checklist for every change.

## Commands

```bash
pnpm verify           # THE acceptance gate (scripts/verify.sh). Run before opening a PR.
pnpm dev              # docs dev server (:3000), registry at /r/*.json
pnpm build            # registry build + docs build
pnpm docs:sync        # consumer-zero: build registry and copy ui components/utils/tokens
pnpm --filter docs sync:all       # docs:sync + generated json + contracts/MDX
pnpm check:types      # tsc (docs + blocks, after sync)
pnpm check:blocks-types # typecheck dedicado de packages/registry/blocks
pnpm check:registry   # validate registry.json graph (no cycles, deps exist)
pnpm check:contrast   # R5 WCAG 2.1 contrast check, light + dark
pnpm check:all        # check:types + check:registry + check:contrast
pnpm check:workflow   # workflow docs/templates/ruleset/parity checks
pnpm check:styles     # style/token integration audit (docs)
pnpm check:tokens     # strict arbitrary-class / 4px-grid guardrail
pnpm check:drift      # consumer-zero / tokens / contracts drift guard
pnpm check:counts     # every count stated in docs/artifacts must derive from registry.json / SPEC.md
pnpm check:routes     # HTTP smoke of the production docs build (next start)
node scripts/screenshots.mjs            # 186 captures: 93 routes × light/dark (needs Playwright Chromium)
node scripts/screenshots.mjs --focus    # WCAG 2.4.7 sweep: focus indicator + ring clipping, writes JSON
node scripts/screenshots.mjs --list     # print the route catalogue derived from the generated catalog
node scripts/screenshots.mjs --groups   # print the group catalogue
node scripts/screenshots.mjs --group kitchen-sink --theme light   # one named group of routes
node scripts/screenshots.mjs --group changed --base origin/main   # only the routes the diff can affect
node scripts/screenshots.mjs --only button,switch --theme dark   # iterate on one thing
node scripts/screenshots.mjs --focus --focus-shots                # + a capture per finding
```

Route groups (`--group`): `all` · `landing` · `docs` · `components` · `blocks` ·
`kitchen-sink` · `changed`. `changed` maps the diff against `--base` to the
routes it can affect and widens to every route when a file cannot be
attributed (tokens, themes, the docs chrome). The `screenshots` workflow
exposes the same menu (`group`, `theme`, `focus`, `base_ref`) and runs on any
branch without merging:

```bash
gh workflow run screenshots.yml --ref <branch> -f group=kitchen-sink -f theme=light
gh run download <run-id> -n screenshots
```

Full reference: [docs/screenshots.md](./docs/screenshots.md).

In a network-restricted sandbox (no Playwright CDN, no `apt`) point the script at the
npm-distributed Chromium — `@sparticuz/chromium` ships the binary and the NSS/NSPR
libraries inside the tarball, and Playwright drives it fine:

```bash
CHROMIUM_PATH=/tmp/chromium \
LD_LIBRARY_PATH=/tmp/al2023libs/lib:$LD_LIBRARY_PATH \
node scripts/screenshots.mjs --focus --only button
```


`scripts/verify.sh` is the single definition of the gate and CI
(`.github/workflows/ci.yml`, job `verify`) runs the same command. **Never let
local and CI diverge** — if you add a gate step, add it in `scripts/verify.sh`
only.

## Honesty rule

**Do not claim a check passed if it could not run.** If a step could not run
in your environment, say `"not verified locally — CI will run it"` and state
exactly what was skipped. Never report "all checks passed" for a partial run.

## Design system invariants (R1–R36)

- **R1** Components consume only semantic tokens (`bg-card`, `text-primary`…).
  Never raw primitives (`--neutral-900`) or hex in components.
- **R2** Every surface token has a `-foreground` pair.
- **R3** Theming remaps the same names in `.dark`; components never know the theme.
- **R5** Contrast minimums: fg/bg ≥ 15:1, muted ≥ 4.5:1, primary ≥ 4.5:1.
- **R7–R12** `cn()` last (consumer wins), `forwardRef` + prop spread, states via
  attributes (`aria-*`/`data-*`), icon sizes controlled by the component,
  stable `data-slot`, exported CVA variants are contract.
- **R13–R18** Surface levels (0–3), z-tiers only (`z-(--z-*)`), animations by
  `data-state`, scrim from tokens, shadows are tokens.
- **R19–R25** State machine order `pending > error > empty > success`; retry
  mandatory in `ErrorState`; skeletons replicate geometry; a11y of states.
- **R26–R30** View state in URL, explicit scroll regions, archetypes inherit
  state machine, sticky surfaces with z-tiers + blur, mobile adaptation.
- **R31–R35** shadcn-valid items, complete topological
  `registryDependencies`, themes without touching components, customization
  outside component files, semver on `contractsVersion`.
- **R36** Preview chrome: docs chrome sits on the top edge of the preview and
  never covers the artifact's own bottom furniture (CRUD bulk actions, Settings
  save bar); the artifact keeps its in-preview chrome (sidebar, breadcrumb,
  search) and docs does not duplicate it; preview frames always have a definite
  height (`h-svh` + `h-full` iframe; card + `h-128` for contract pages; never
  `min-h-svh`); depth comes from `--z-*` tokens and z is never compared across
  the iframe boundary. See `SPEC.md` §5.1.

## Changing the system

- **Token/theme change:** edit `packages/tokens/globals.css`, update the
  contract, run `pnpm check:contrast`, add a changeset (patch/minor/major).
- **Component API / `data-slot` / variant change:** update the component
  **and** its contract in `packages/registry/contracts/<name>.md` **and**
  `registry.json` if files/deps change. Renaming a `data-slot` or removing a
  variant is **breaking** → bump `contractsVersion` in `SPEC.md` (R35) +
  changeset with `major`.
- **New component/block:** follow the 6-piece pattern (CVA, forwardRef,
  spread, `cn()` last, `data-slot`, `asChild` where applicable), add contract,
  add registry item with dependencies, add docs page/demo, run `pnpm verify`.
- **Never edit generated files** in `apps/docs/components/ui/`,
  `apps/docs/lib/utils.ts`, `apps/docs/app/tokens.generated.css`.

## PR and review scope discipline

Every PR must stay bound to the acceptance criteria of its linked issue (see
`.github/PULL_REQUEST_TEMPLATE.md`, enforced by `.github/workflows/pr-scope.yml`).

- Before coding, read the linked issue's checkboxes and declare the in-scope
  files/areas in the PR body.
- **One issue per PR**; no opportunistic refactors or speculative hardening.
- Triage every review finding into one of three buckets:
  1. **In-scope defect** — fix in this PR.
  2. **Regression caused by this PR** — fix in this PR.
  3. **Out-of-scope or pre-existing outside the linked issue scope** — open/link
     a follow-up issue and defer it. Do not expand the PR to fix it here.
     Pre-existing defects that the linked issue requires fixing remain in
     scope and must not be deferred.
- After **2 review/fix rounds**, pause and do a maintainer scope review instead
  of continuing round-by-round hardening.
- Before each push, compare changed files against the declared scope. If
  unrelated areas appeared, split them into a separate issue/PR.

## Adversarial review before opening a PR

No PR is opened without an adversarial pass over the diff, recorded in the PR
body (*Adversarial review* section):

1. **Scope:** every changed file declared in *In scope*? One issue per PR?
2. **Design system / contracts:** R1–R36 respected? contract + `registry.json`
   updated? `contractsVersion` bump if breaking? tokens docs consistent?
3. **a11y / UX:** focus visible, keyboard, ARIA wiring, light + dark contrast?
4. **Tests/gates:** is there a gate that reproduces the bug / verifies the
   fix? If not, why not?
5. **Docs:** did commands, contracts, or docs change without updates?
6. **Disposition:** every finding classified as fixed / deferred / rejected.

**Prove a gate can fail.** A new check that has only ever been seen passing is
unverified. Reintroduce the bug (or point the script at stale input), watch
the gate go red, then restore. Record the evidence in the PR (`✗ …` output).

## PR lifecycle and merge gate

Every issue/PR follows the same flow:

1. **Adversarial review** of the diff before opening the PR (section above),
   recorded in the PR body.
2. Open the PR with `Closes #N` and every template section, including
   `## Review & merge gate`.
3. **Request CodeRabbit review** by commenting `@coderabbitai review` when
   `.coderabbit.yaml` is configured (this repo has <10 stars, so CodeRabbit
   skips automatic reviews; the explicit request — or its "Trigger review"
   checkbox — is required).
4. **Wait for CI and for any review in progress**: required checks `verify`
   and `PR scope contract` green, and CodeRabbit (or any other reviewer)
   finished.
5. **Triage every review finding** as fixed / deferred to follow-up issue /
   rejected with rationale; record the dispositions in the PR (reply comment
   or body).
6. **Only then merge** (squash). Never merge with open in-scope defects,
   pending required checks, or a review still in progress.
7. If CodeRabbit is unavailable or rate-limited (e.g. review cap), record
   `CodeRabbit: unavailable/skipped — <reason>` in the PR and continue. Never
   invent a review result.

## Workflow references

- [`SPEC.md`](./SPEC.md) — 36 rules (R1–R36).
- [`docs/definition-of-done.md`](./docs/definition-of-done.md) — closure checklist.
- [`docs/workflow-plan.md`](./docs/workflow-plan.md) — audit of `jtanori/asistente`,
  adopted workflow, branch protection, issue plan.
- [`CONTRIBUTING.md`](./CONTRIBUTING.md) — contribution flow.
