# Stitch design workflow

Reusable, manually dispatched workflow for requesting **Stitch design explorations** for ACME-UI (starting with the landing hero, #231).

> Stitch output is an **exploration/proposal**, not production UI and not design-system acceptance proof. Implementable UI still follows `SPEC.md`, `packages/tokens/globals.css`, component contracts and review.

## What is included

| Path | Purpose |
| --- | --- |
| `design-system/DESIGN.md` | Master Stitch brief (Prompt 0): visual direction, semantic token/surface rules, typography, landing foundation and reference assets. |
| `design-system/STITCH-PROMPTS.md` | Numbered sequential prompts. Prompt 0 points to `DESIGN.md`; Prompt 1 is the hero-only desktop prompt for #231. |
| `design-system/preview/manifest.mjs` | Prompt/screen inventory, default prompt selection, `maxPromptNumber`, reference asset metadata and prompt reference selections. |
| `design-system/preview/stitch.mjs` | `@google/stitch-sdk@0.4.0` generation script: creates/reuses a project, uploads reference images idempotently, runs text or reference-guided (`edit_screens`) prompts, downloads HTML + PNG, writes `artifacts/stitch/manifest.json`, redacts secrets/signed URLs. |
| `design-system/preview/stitch.test.mjs` | Unit tests for prompt/device/model validation, reference asset validation/upload planning, reference-response parsing, downloads, redaction and atomic manifest writes. |
| `.github/workflows/stitch-designs.yml` | Manual `workflow_dispatch` path that requires `STITCH_API_KEY`, runs `pnpm design:stitch` and uploads the `stitch-designs` artifact. |

This workflow is intentionally **not** part of `pnpm verify` or normal CI. Paid/network generation only happens when an operator dispatches it.

## One-time setup

1. Create a Stitch API key.
2. Add it as a GitHub Actions repository secret named **`STITCH_API_KEY`**.
3. Optionally add a repository variable **`STITCH_PROJECT_ID`** if you always want to reuse one Stitch project by default.
4. Never commit the key, a `.env` with the key, or signed output URLs.

Local runs also need `STITCH_API_KEY` in the environment. The script fails before importing the SDK or making network calls when it is missing.

## Requesting designs

The current prompt catalogue is desktop-only (1440 px Web):

- **Prompt 0** — master style + landing foundation (sourced from `design-system/DESIGN.md`, text-only)
- **Prompt 1** — landing hero only (#231), reference-guided via uploaded reference screens
- **Prompt 2** — secondary landing hero variant (Dashboard + Master-Detail + Three-Column, gradient chrome, compact logo lockup, richer background), reference-guided

Dispatch from a branch:

```bash
# New Stitch project: generate the master foundation and the hero in order
gh workflow run stitch-designs.yml --ref <branch> -f prompts=0-1

# Reuse an existing project that already has the master foundation
gh workflow run stitch-designs.yml --ref <branch> \
  -f project_id=<stitch-project-id> -f prompts=1
```

Workflow inputs:

| Input | Meaning |
| --- | --- |
| `project_id` | Optional existing Stitch project ID. Blank creates a new project and records its ID in the manifest before paid generation. |
| `prompts` | Prompt numbers/ranges, e.g. `1`, `0-1`, `1,0`. Default `0-1`. Numbers above `maxPromptNumber` are rejected. |
| `device_type` | Blank plans desktop-only. `MOBILE`, `TABLET` or `AGNOSTIC` are only for an explicit later pass. |
| `model_id` | Optional Stitch model (`GEMINI_3_PRO`, `GEMINI_3_FLASH`, `GEMINI_3_1_PRO`, `GEMINI_3_8_FLASH`, `GEMINI_3_5_FLASH_LITE`). |
| `upload_references` | Upload reference images into the project and use them as generation context for reference-guided prompts. Default `true`. Set `false` for a text-only fallback pass. |

The workflow sets a concurrency group per ref so parallel paid runs cannot overlap, and uses read-only repository permissions.

### Downloading artifacts

The workflow uploads a `stitch-designs` artifact (7-day retention) containing:

```text
artifacts/stitch/
  manifest.json                  # project ID, prompt hashes, screen statuses, artifact paths
  html/prompt-01-desktop-<id>.html
  screenshots/prompt-01-desktop-<id>.png

artifacts/stitch-failed/         # only on a failed run; previous artifacts/stitch is preserved
  manifest.json
```

`manifest.json` records the created/reused project ID, SDK version, prompt selection, device mode, model ID, reference asset paths, and per-screen status. It deliberately omits API keys and signed URLs.

A run writes into a staging directory and replaces `artifacts/stitch` only after all screens/assets succeed. If generation or download fails, the previous published outputs remain intact and the failed run's partial diagnostics are moved to `artifacts/stitch-failed/`.

```bash
gh run list --workflow stitch-designs.yml --limit 5
gh run download <run-id> -n stitch-designs
```

## Reference images

Reference assets live in the repository and are listed in
`manifest.referenceAssets` with stable titles, roles and upload flags:

- `ref:hero-mood` — `docs/design/landing-hero-reference.png` (composition, lighting and mood only; **not** the UI source)
- `ref:block-dashboard-{light,dark}` — `docs/design/landing/blocks-dashboard-{light,dark}.png`
- `ref:block-master-detail-{light,dark}` — `docs/design/landing/blocks-master-detail-{light,dark}.png`
- `ref:block-three-column-{light,dark}` — `docs/design/landing/blocks-three-column-{light,dark}.png`
- `ref:block-settings-{light,dark}` — `docs/design/landing/blocks-settings-{light,dark}.png`
- `ref:block-crud-{light,dark}` — `docs/design/landing/blocks-crud-{light,dark}.png`
- `ref:logo-{light,dark}` — `docs/design/brand/logo-{light,dark}.webp`

When a selected prompt declares references (`manifest.promptReferences`), the
script:

1. validates every uploadable reference file exists and has a supported
   extension (`.png`, `.jpg`, `.jpeg`, `.webp`, `.htm`, `.html`);
2. lists existing project screens and skips any reference whose stable title is
   already present (idempotent uploads);
3. uploads new references with `project.upload(filePath, { title })` and records
   their screen IDs and statuses in the manifest;
4. runs the prompt through Stitch `edit_screens` with all selected reference
   screen IDs as context instead of `generate_screen_from_text`.

Prompt 1 selects `ref:hero-mood`, the light block screenshots and `ref:logo-light`.
Prompt 2 selects `ref:hero-mood`, Dashboard, Master-Detail, Three-Column and
`ref:logo-light` for the secondary variant with gradient chrome, compact logo
lockup and richer background.
The hero reference is explicitly treated as composition/lighting/mood only; the
real block screenshots are the interface source. The logo is brand context for
exploration — the final implementation applies the actual brand asset.

Set `upload_references=false` for a text-only fallback pass. If API reference
conditioning does not behave as expected, use the manual Stitch UI fallback:

1. Open the Stitch project (`STITCH_PROJECT_ID`, e.g. `13968749909549078611`) in
   the Stitch UI.
2. Upload or drag the files from `docs/design/landing/` and
   `docs/design/brand/` onto the project canvas (the workflow already uploads
   them as `ref:*` image screens when `upload_references=true`).
3. Select the hero mood reference, the light block screenshots and the light
   logo screen as context (Ctrl/Cmd-click), attach Prompt 1 from
   `design-system/STITCH-PROMPTS.md`, and generate/edit there.
4. Keep the role rules: hero mood is composition/lighting only; real block
   screenshots are the UI source; the logo is brand context.

## Prompt and manifest maintenance

To add a prompt:

1. Add `## PROMPT <N> — <title>` to `design-system/STITCH-PROMPTS.md`.
2. Add the corresponding screen entry to `design-system/preview/manifest.mjs`.
3. Update `stitchPromptNumbers` and `maxPromptNumber` in `manifest.mjs`.
4. Run `pnpm design:test` and, if relevant, `node --test` for new script helpers.
5. Record any new reference assets in `referenceAssets`.

Keep prompts **one screen/view at a time**, desktop 1440 default, Spanish UI copy, and avoid inventing features, metrics, endpoints or compliance claims.

## Failure, security and cost behavior

- Missing `STITCH_API_KEY` fails before dependency import/network operation.
- Invalid prompt range, duplicate prompt, unsupported device or unknown model fails before generation.
- Missing/unsupported reference files or unknown reference titles fail before project creation/generation.
- Reference uploads are idempotent by stable title; existing uploaded screen IDs are reused and recorded in the manifest.
- A `CLARIFICATION_REQUIRED` response is recorded with the redacted question/suggested replies; no automatic retry is attempted (including from reference-guided `edit_screens` calls).
- A paid generation is recorded (screen ID + status) before asset downloads, so the result is recoverable if a download fails.
- Existing published outputs are preserved until the staged run succeeds; failed runs keep partial diagnostics separately in `artifacts/stitch-failed/`.
- Non-Stitch download responses are validated against the expected kind (HTML text for `html`, image signature for `image`) before being accepted.
- API keys, bearer tokens, signed URLs and clarification fields are redacted from errors, logs and the manifest.
- Stitch generation is an external paid operation; dispatch only when you intend to spend generation credit.

## Local checks

```bash
pnpm design:test          # unit tests, no network or key required
pnpm check:workflow       # workflow/docs parity checks
pnpm secrets              # secret scan
git diff --check
```

Do not run `pnpm design:stitch` without `STITCH_API_KEY`, and do not add it to `pnpm verify`.
