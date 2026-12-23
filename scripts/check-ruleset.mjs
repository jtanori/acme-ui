#!/usr/bin/env node
/**
 * Validates .github/rulesets/main-protection.json against the workflows:
 * required status-check contexts must exist as real workflow job names,
 * and a single-maintainer repo must not require approvals.
 */
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { parse } from "yaml";

const RULESET = ".github/rulesets/main-protection.json";
const WORKFLOWS_DIR = ".github/workflows";

if (!existsSync(RULESET)) {
  console.error(`missing ${RULESET}`);
  process.exit(1);
}

let failures = 0;
const pass = (m) => console.log(`  ✓ ${m}`);
const bad = (m) => {
  console.error(`  ✗ ${m}`);
  failures += 1;
};

const ruleset = JSON.parse(readFileSync(RULESET, "utf8"));
const jobNames = new Set();

for (const file of readdirSync(WORKFLOWS_DIR).filter((f) => /\.ya?ml$/.test(f))) {
  const wf = parse(readFileSync(`${WORKFLOWS_DIR}/${file}`, "utf8"));
  for (const [id, job] of Object.entries(wf?.jobs ?? {})) {
    jobNames.add(id);
    if (job?.name) jobNames.add(job.name);
  }
}

const prRule = (ruleset.rules ?? []).find((r) => r.type === "pull_request");
if (!prRule) {
  bad("ruleset missing pull_request rule");
} else {
  const count = prRule.parameters?.required_approving_review_count ?? 0;
  if (count !== 0) {
    bad(`required_approving_review_count is ${count}; single maintainer needs 0`);
  } else {
    pass("required_approving_review_count = 0");
  }
}

const checksRule = (ruleset.rules ?? []).find((r) => r.type === "required_status_checks");
const contexts = (checksRule?.parameters?.required_status_checks ?? []).map((c) =>
  typeof c === "string" ? c : c.context
);

if (contexts.length === 0) {
  bad("ruleset has no required_status_checks contexts");
} else {
  for (const context of contexts) {
    if (jobNames.has(context)) {
      pass(`required context "${context}" matches a workflow job`);
    } else {
      bad(`required context "${context}" has no matching workflow job name (found: ${[...jobNames].join(", ")})`);
    }
  }
}

if (failures > 0) {
  console.error(`ruleset check: ${failures} failure(s)`);
  process.exit(1);
}
console.log("ruleset check OK");
