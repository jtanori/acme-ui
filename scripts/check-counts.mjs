#!/usr/bin/env node
/**
 * Counts must come from the registry, never from memory.
 *
 * The rule this guards was learned the hard way: `rules.json` sat at 35 while
 * `SPEC.md` declared R36, and `check:drift` was green because the generator
 * produced the same (incomplete) file. Any number a document, gate or artifact
 * states about the catalogue has to be derivable from `registry.json` or
 * `SPEC.md` — otherwise it is a claim, not a check.
 *
 * Usage: node scripts/check-counts.mjs
 */
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(ROOT, p), "utf-8");
const readJson = (p) => JSON.parse(read(p));

let failures = 0;
const ok = (label, detail = "") => console.log(`  ✓ ${label}${detail ? ` — ${detail}` : ""}`);
const fail = (label, detail) => {
  failures += 1;
  console.error(`  ✗ ${label}${detail ? ` — ${detail}` : ""}`);
};

// ── Fuente de verdad ────────────────────────────────────────────────────────
const registry = readJson("packages/registry/registry.json");
const items = registry.items ?? [];
const byType = items.reduce((acc, item) => {
  acc[item.type] = (acc[item.type] ?? 0) + 1;
  return acc;
}, {});
const counts = {
  ui: byType["registry:ui"] ?? 0,
  block: byType["registry:block"] ?? 0,
  theme: byType["registry:theme"] ?? 0,
  lib: byType["registry:lib"] ?? 0,
  total: items.length,
};
ok("registry.json", `${counts.ui} ui · ${counts.block} blocks · ${counts.theme} theme · ${counts.lib} lib · ${counts.total} items`);

// ── Reglas: SPEC.md manda ──────────────────────────────────────────────────
const spec = read("SPEC.md");
const specRuleIds = new Set();
for (const match of spec.matchAll(/\bR(\d{1,2})\b/g)) {
  const n = Number.parseInt(match[1], 10);
  if (n >= 1) specRuleIds.add(n);
}
const specRuleCount = Math.max(...specRuleIds);
const rules = readJson("apps/docs/lib/generated/rules.json");
if (rules.count === specRuleCount && rules.rules.length === specRuleCount) {
  ok("rules.json count matches SPEC.md", `${rules.count} rules`);
} else {
  fail(
    "rules.json count matches SPEC.md",
    `rules.json=${rules.count} (${rules.rules.length} entries) but SPEC.md declares up to R${specRuleCount}`
  );
}
for (let n = 1; n <= specRuleCount; n += 1) {
  if (!rules.rules.some((rule) => rule.id === `R${n}`)) {
    fail("rules.json exposes every rule declared in SPEC.md", `missing R${n}`);
  }
}
if (!failures) ok("rules.json exposes every rule declared in SPEC.md");

// ── Catálogo de navegación: secciones == registry ───────────────────────────
const catalog = readJson("apps/docs/lib/generated/catalog.json");
const sections = catalog.sections ?? [];
for (const section of sections) {
  const declared = section.count ?? section.items?.length ?? 0;
  const actual = section.items?.length ?? 0;
  if (declared !== actual) {
    fail(`catalog.json section "${section.id}" count is honest`, `count=${declared} items=${actual}`);
  }
}

// Components are spread over several navigation sections (forms, overlays,
// data & navigation); the invariant is the total per group, not per section.
const groupTotals = sections.reduce((acc, section) => {
  acc[section.group] = (acc[section.group] ?? 0) + (section.items?.length ?? 0);
  return acc;
}, {});
if (groupTotals.components === counts.ui) {
  ok("catalog.json components match registry", `${groupTotals.components} across ${sections.filter((s) => s.group === "components").length} sections`);
} else {
  fail("catalog.json components match registry", `${groupTotals.components ?? 0} catalogued vs ${counts.ui} in registry.json`);
}
if (groupTotals.blocks === counts.block) {
  ok("catalog.json blocks match registry", `${groupTotals.blocks} blocks`);
} else {
  fail("catalog.json blocks match registry", `${groupTotals.blocks ?? 0} catalogued vs ${counts.block} in registry.json`);
}

const blockItems = sections.filter((section) => section.group === "blocks").flatMap((section) => section.items ?? []);
const wrongHrefs = blockItems.filter((item) => !item.href.endsWith("/docs"));
if (wrongHrefs.length > 0) {
  fail("block entries link to their documentation page", wrongHrefs.map((item) => item.href).join(", "));
} else {
  ok("block entries link to their documentation page", `${blockItems.length} × /docs/blocks/<n>/docs`);
}

// ── Índice público del registry (si está construido) ───────────────────────
const indexPath = "apps/docs/public/r/index.json";
if (existsSync(join(ROOT, indexPath))) {
  const index = readJson(indexPath);
  if (index.length === counts.total) ok("/r/index.json matches registry.json", `${index.length} items`);
  else fail("/r/index.json matches registry.json", `${index.length} entries vs ${counts.total} items`);
} else {
  console.log("  · /r/index.json not built (run pnpm build:registry) — skipped");
}

// ── Números citados en documentación ───────────────────────────────────────
const prose = ["README.md", "CONTRIBUTING.md", "AGENTS.md", "apps/docs/content/docs/rules.mdx"]
  .filter((file) => existsSync(join(ROOT, file)))
  .map((file) => ({ file, text: read(file) }));

const nounPairs = [
  [/(\d+)\s+(?:componentes?|components?|UI)\b/gi, counts.ui, "components"],
  [/(\d+)\s+(?:bloques?|blocks?)\b/gi, counts.block, "blocks"],
  [/(\d+)\s+(?:items?|items)\b/gi, counts.total, "items"],
  [/(\d+)\s+(?:reglas?|rules?)\b/gi, specRuleCount, "rules"],
];
const IGNORE_LINE = /changelog|históric|historical|v1\.0\.0|v1\.0\.1|v1\.0\.2 —|post-1\.1|antes de v1/i;

for (const { file, text } of prose) {
  for (const [pattern, expected, kind] of nounPairs) {
    for (const match of text.matchAll(pattern)) {
      const line = match.input.slice(0, match.index).split("\n").pop() ?? "";
      if (IGNORE_LINE.test(line)) continue;
      const stated = Number.parseInt(match[1], 10);
      if (stated !== expected) {
        fail(`${file} states the right number of ${kind}`, `"${match[0]}" but registry/SPEC says ${expected}`);
      }
    }
  }
}

if (failures > 0) {
  console.error(`\n✗ check-counts: ${failures} mismatch(es). Numbers must be derived, not remembered.`);
  process.exit(1);
}
console.log("\n✓ check-counts: every stated count matches registry.json / SPEC.md");
