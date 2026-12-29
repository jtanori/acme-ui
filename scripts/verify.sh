#!/usr/bin/env bash
# Single acceptance gate for acme-ui. Run before opening a PR:
#   pnpm verify
#
# CI (.github/workflows/ci.yml) runs exactly this script in the `verify` job.
# Never let local and CI diverge: if you add a gate step, add it here only.
#
# Honesty rule: do not claim a check passed if it could not run.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

step() { printf '\n\033[1m▶ %s\033[0m\n' "$1"; }

# 1) Generate consumer-zero artifacts before typecheck: apps/docs/components/ui,
#    apps/docs/lib/utils.ts and tokens.generated.css are gitignored and absent
#    in a clean checkout.
step "docs sync (consumer-zero generated files)"
pnpm --filter docs sync

step "workflow checks (docs/templates/ruleset/gate parity)"
bash scripts/check-workflow.sh

step "registry import boundaries (no next/*)"
node scripts/check-registry-boundaries.mjs

step "typecheck"
pnpm check:types

step "blocks typecheck"
pnpm check:blocks-types

step "build registry"
pnpm build:registry

step "validate registry (schema, graph, no cycles)"
pnpm check:registry

step "consumer fixture (Vite/React, local registry)"
pnpm test:consumer

step "contrast check (R5)"
pnpm check:contrast

step "consumer theme contract (required tokens + contrast, light/dark + light-only example)"
pnpm check:theme packages/registry/themes/base.css
pnpm check:theme packages/registry/themes/example-brand.css --light-only

step "docs drift check (consumer-zero / tokens / contracts)"
node scripts/check-docs-drift.mjs

step "counts derived from registry.json / SPEC.md (no remembered numbers)"
node scripts/check-counts.mjs

step "style audit (tokens / layout / markdown)"
node scripts/audit-styles.mjs

step "token leakage audit (strict: arbitrary classes + docs/landing grid)"
node scripts/audit-token-leakage.mjs --strict

step "copy audit (hardcoded UI copy guardrail)"
node scripts/audit-copy.mjs

step "build docs (consumer-zero + registry-to-public)"
pnpm --filter docs build

step "docs route smoke (production build)"
node scripts/check-docs-routes.mjs

step "block behavior audit (dead controls, footer states, brand target)"
node scripts/audit-block-behavior.mjs --json block-behavior-report.json

# Both audits below need a browser. In CI that is
# `pnpm exec playwright install --with-deps chromium`; locally the same command,
# or point CHROMIUM_PATH at a Chromium build. They fail loudly when the browser
# is missing — a gate that silently skips is not a gate.
step "accessibility audit (axe-core, every route, light + dark)"
node scripts/audit-a11y.mjs --json a11y-report.json

step "bundle budget (per-route gzip js/css vs scripts/bundle-budget.json)"
node scripts/audit-bundle.mjs --json bundle-report.json

step "secret scan"
node scripts/secret-scan.mjs

step "dependency audit (documented allow-list)"
node scripts/audit-gate.mjs

step "system audit"
node scripts/audit-system.mjs --out -

echo ""
echo "✓ all checks passed"
