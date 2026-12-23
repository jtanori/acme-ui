#!/usr/bin/env bash
# Checks the workflow machinery itself without network access.
# Used by scripts/verify.sh and CI (single gate).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

failures=0
pass() { printf '  ✓ %s\n' "$1"; }
bad() {
  printf '  ✗ %s\n' "$1" >&2
  failures=$((failures + 1))
}

# --- shell syntax -----------------------------------------------------------
for script in scripts/*.sh; do
  if bash -n "$script" 2>/dev/null; then
    pass "bash -n $script"
  else
    bad "bash -n $script (syntax error)"
  fi
done

# --- JS syntax (parse only) --------------------------------------------------
if command -v node >/dev/null 2>&1; then
  for script in scripts/*.mjs; do
    if node --check "$script" >/dev/null 2>&1; then
      pass "node --check $script"
    else
      bad "node --check $script (syntax error)"
    fi
  done
else
  bad "node is required for workflow checks"
fi

# --- required workflow docs ---------------------------------------------------
for doc in AGENTS.md docs/definition-of-done.md docs/workflow-plan.md .github/PULL_REQUEST_TEMPLATE.md; do
  if [ -f "$doc" ]; then
    pass "$doc exists"
  else
    bad "$doc missing"
  fi
done

# --- PR template required sections -------------------------------------------
if grep -Fq "Closes #" .github/PULL_REQUEST_TEMPLATE.md 2>/dev/null; then
  pass "PR template has 'Closes #'"
else
  bad "PR template missing 'Closes #'"
fi
for section in "Issue acceptance criteria" "In scope" "Out of scope" "Verification" "Adversarial review" "Review & merge gate"; do
  if grep -Eq "^## ${section}" .github/PULL_REQUEST_TEMPLATE.md 2>/dev/null; then
    pass "PR template section: ## ${section}"
  else
    bad "PR template missing section: ## ${section}"
  fi
done
if grep -Fq "@coderabbitai review" .github/PULL_REQUEST_TEMPLATE.md 2>/dev/null && grep -Fq "no pending reviews before merge" .github/PULL_REQUEST_TEMPLATE.md; then
  pass "PR template documents CodeRabbit request and wait-for-review gate"
else
  bad "PR template missing CodeRabbit request / wait-for-review gate"
fi
if grep -Fq "Review & merge gate" AGENTS.md 2>/dev/null && grep -Fq "@coderabbitai review" AGENTS.md; then
  pass "AGENTS.md documents PR lifecycle / merge gate"
else
  bad "AGENTS.md missing PR lifecycle / merge gate"
fi
if grep -Fq "CodeRabbit review solicitado" docs/definition-of-done.md 2>/dev/null; then
  pass "Definition of Done includes CodeRabbit review gate"
else
  bad "Definition of Done missing CodeRabbit review gate"
fi

# --- issue forms YAML (fail closed) ------------------------------------------
if node scripts/check-issue-forms.mjs >/dev/null 2>&1; then
  pass "issue templates are valid YAML forms"
else
  bad "issue templates validation failed (run: node scripts/check-issue-forms.mjs)"
fi

# --- CODEOWNERS ---------------------------------------------------------------
if [ -f .github/CODEOWNERS ]; then
  if grep -q "@jtanori/design-system-core" .github/CODEOWNERS; then
    bad "CODEOWNERS references non-existent team @jtanori/design-system-core"
  elif grep -q "@jtanori" .github/CODEOWNERS; then
    pass "CODEOWNERS references @jtanori (no placeholder teams)"
  else
    bad "CODEOWNERS does not reference @jtanori"
  fi
else
  bad ".github/CODEOWNERS missing"
fi

# --- single gate parity -------------------------------------------------------
if [ -x scripts/verify.sh ]; then
  pass "scripts/verify.sh exists and is executable"
else
  bad "scripts/verify.sh missing or not executable"
fi
if node -e '
  const p = require("./package.json");
  if (p.scripts?.verify !== "bash scripts/verify.sh" || p.scripts?.["ci:local"] !== "bash scripts/verify.sh") process.exit(1);
' 2>/dev/null; then
  pass "package.json verify/ci:local point to scripts/verify.sh"
else
  bad "package.json verify/ci:local must point to bash scripts/verify.sh"
fi
if grep -Eq '^  verify:' .github/workflows/ci.yml 2>/dev/null && grep -Fq 'run: pnpm verify' .github/workflows/ci.yml; then
  pass "ci.yml has job 'verify' running 'pnpm verify'"
else
  bad "ci.yml must have job 'verify' running 'pnpm verify'"
fi
if node -e '
  const fs = require("fs"), path = require("path"), YAML = require("yaml");
  let pinned = false;
  for (const f of fs.readdirSync(".github/workflows").filter((f) => /\.ya?ml$/.test(f))) {
    const wf = YAML.parse(fs.readFileSync(path.join(".github/workflows", f), "utf8"));
    for (const job of Object.values(wf.jobs || {})) {
      for (const step of job.steps || []) {
        if (typeof step.uses === "string" && step.uses.startsWith("pnpm/action-setup") && step.with && step.with.version !== undefined) pinned = true;
      }
    }
  }
  process.exit(pinned ? 1 : 0);
' 2>/dev/null; then
  pass "pnpm/action-setup does not pin a conflicting version"
else
  bad "pnpm/action-setup pins version: (conflicts with packageManager)"
fi

# --- ruleset <-> workflow job coherence --------------------------------------
if node scripts/check-ruleset.mjs >/dev/null 2>&1; then
  pass "ruleset required contexts match workflow job names"
else
  bad "ruleset coherence failed (run: node scripts/check-ruleset.mjs)"
fi

# --- pr-scope self-test --------------------------------------------------------
if node scripts/pr-scope-selftest.mjs >/dev/null 2>&1; then
  pass "pr-scope workflow self-test"
else
  bad "pr-scope self-test failed (run: node scripts/pr-scope-selftest.mjs)"
fi

echo ""
if [ "$failures" -gt 0 ]; then
  echo "✗ check-workflow: $failures failure(s)" >&2
  exit 1
fi
echo "✓ check-workflow OK"
