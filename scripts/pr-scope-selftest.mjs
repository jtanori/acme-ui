#!/usr/bin/env node
/**
 * Self-test for .github/workflows/pr-scope.yml.
 *
 * The scope workflow is JavaScript embedded in YAML: no linter looks at it,
 * and a broken regex either fails every PR or silently passes everything.
 * This harness extracts the inline script and runs it against fixtures with
 * a mocked `context` and `core`.
 *
 *   node scripts/pr-scope-selftest.mjs
 */
import { readFileSync } from "node:fs";
import vm from "node:vm";

const WORKFLOW = ".github/workflows/pr-scope.yml";

function extractScript(yamlText) {
  const lines = yamlText.split("\n");
  const start = lines.findIndex((l) => /^\s*script:\s*\|\s*$/.test(l));
  if (start === -1) throw new Error("pr-scope.yml: no 'script: |' block found");
  const baseIndent = lines[start].match(/^(\s*)/)[1].length;
  const body = [];
  for (let i = start + 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.trim() === "") {
      body.push("");
      continue;
    }
    const indent = line.match(/^(\s*)/)[1].length;
    if (indent <= baseIndent) break;
    body.push(line.slice(baseIndent + 2));
  }
  const script = body.join("\n").trim();
  if (!script.includes("setFailed")) {
    throw new Error("pr-scope.yml: extracted script looks wrong (no setFailed)");
  }
  return script;
}

function run(script, body) {
  let failure = null;
  const context = {
    context: { payload: { pull_request: { body } } },
    core: { setFailed: (message) => { failure = message; } },
  };
  vm.createContext(context);
  vm.runInContext(script, context, { timeout: 2000 });
  return failure;
}

const contract = {
  good: `Closes #1

## Issue acceptance criteria
- [ ] gate exists

## In scope
- scripts/verify.sh

## Out of scope / deferred
- none

## Verification
- [ ] pnpm verify

## Adversarial review
- [ ] scope checked

## Review & merge gate
- [ ] CodeRabbit review requested and triaged`,
};

contract.noLinkedIssue = contract.good.replace("Closes #1", "Refs nothing");
contract.linkOnly = "Closes #1";
contract.emptyBody = "";
contract.missingSection = contract.good.replace("## Adversarial review", "## Notes");
contract.missingReviewGate = contract.good.replace("## Review & merge gate", "## Gate");
contract.fencedTemplate = `Closes #1
\`\`\`
## Issue acceptance criteria
## In scope
## Out of scope / deferred
## Verification
\`\`\`
## Adversarial review`;
contract.issueUrl = contract.good.replace(
  "Closes #1",
  "Closes https://github.com/jtanori/acme-ui/issues/1",
);
contract.repoIssueRef = contract.good.replace("Closes #1", "Closes jtanori/acme-ui#1");

const expectations = {
  good: true,
  issueUrl: true,
  repoIssueRef: true,
  noLinkedIssue: false,
  linkOnly: false,
  emptyBody: false,
  missingSection: false,
  missingReviewGate: false,
  fencedTemplate: false,
};

const script = extractScript(readFileSync(WORKFLOW, "utf8"));
let failures = 0;

for (const [name, expected] of Object.entries(expectations)) {
  const failure = run(script, contract[name]);
  const passed = expected ? failure === null : failure !== null;
  if (passed) {
    console.log(`  ✓ pr-scope: ${name} ${expected ? "passes" : "fails"} as expected`);
  } else {
    failures += 1;
    console.error(
      `  ✗ pr-scope: ${name} expected ${expected ? "pass" : "fail"}, got ` +
        (failure === null ? "pass" : `fail: ${failure}`),
    );
  }
}

if (failures > 0) {
  console.error(`pr-scope-selftest: ${failures} failure(s)`);
  process.exit(1);
}
console.log("pr-scope-selftest OK");
