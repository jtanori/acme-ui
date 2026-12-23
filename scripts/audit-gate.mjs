#!/usr/bin/env node
/**
 * Runs `pnpm audit --prod --json` and fails on any advisory not explicitly
 * accepted in docs/security/dependency-audit.md.
 *
 * The markdown document is the single source of truth: every GHSA id listed
 * there is considered triaged/accepted. A NEW advisory breaks this gate.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const AUDIT_DOC = "docs/security/dependency-audit.md";

if (!existsSync(AUDIT_DOC)) {
  console.error(`[audit-gate] missing ${AUDIT_DOC}`);
  process.exit(1);
}

const accepted = new Set(
  readFileSync(AUDIT_DOC, "utf8").match(/GHSA-[a-z0-9-]+/g) ?? [],
);

const result = spawnSync("pnpm", ["audit", "--prod", "--json"], {
  encoding: "utf8",
  maxBuffer: 20 * 1024 * 1024,
});

let payload;
try {
  payload = JSON.parse(result.stdout);
} catch {
  console.error("[audit-gate] could not parse `pnpm audit --prod --json` output (network failure?)");
  console.error((result.stderr || "").split("\n").slice(0, 5).join("\n"));
  process.exit(1);
}

const advisories = Object.values(payload.advisories ?? {});
const unaccepted = advisories.filter((advisory) => {
  const id = String(advisory.url ?? "").split("/").pop();
  return !accepted.has(id);
});

const counts = payload.metadata?.vulnerabilities ?? {};
console.log(
  `[audit-gate] ${advisories.length} advisories (${counts.critical ?? 0} critical, ${counts.high ?? 0} high, ${counts.moderate ?? 0} moderate, ${counts.low ?? 0} low) — ${accepted.size} accepted in ${AUDIT_DOC}`,
);

if (unaccepted.length > 0) {
  console.error("[audit-gate] FAIL — new advisories must be triaged in docs/security/dependency-audit.md:");
  for (const advisory of unaccepted) {
    const id = String(advisory.url ?? "").split("/").pop();
    console.error(`  [${advisory.severity}] ${advisory.module_name}: ${advisory.title}`);
    console.error(`           ${advisory.url}`);
  }
  process.exit(1);
}

console.log("[audit-gate] OK — every advisory is in the documented allow-list");
