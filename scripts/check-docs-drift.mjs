#!/usr/bin/env node
/**
 * Drift guard for the consumer-zero docs site.
 *
 * Regenerates docs artifacts and verifies:
 *  - apps/docs/components/ui/* matches packages/registry/components/ui/* (byte parity)
 *  - apps/docs/lib/utils.ts matches packages/registry/lib/utils.ts
 *  - tracked generated artifacts (lib/generated/*.json, content/docs/components,
 *    content/docs/blocks) are up to date (git diff is empty after regeneration)
 */
import { execSync } from "node:child_process";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

let failures = 0;
const pass = (m) => console.log(`  ✓ ${m}`);
const bad = (m) => {
  console.error(`  ✗ ${m}`);
  failures += 1;
};

function run(cmd) {
  execSync(cmd, { stdio: "inherit", env: { ...process.env, CI: "true" } });
}

console.log("  → regenerating docs artifacts (sync + sync-data + sync-contracts)");
run("pnpm --filter docs sync");
run("pnpm --filter docs sync-data");
run("pnpm --filter docs sync-contracts");
run("pnpm --filter docs sync-agent-guides");
run("pnpm --filter docs sync-llms");
run("pnpm --filter docs sync-agent-templates");
run("pnpm --filter docs build:registry-to-public");

// 1) consumer-zero component parity
const registryUi = "packages/registry/components/ui";
const docsUi = "apps/docs/components/ui";
const registryFiles = readdirSync(registryUi).filter((f) => f.endsWith(".tsx")).sort();

for (const file of registryFiles) {
  const src = join(registryUi, file);
  const dst = join(docsUi, file);
  if (!existsSync(dst)) {
    bad(`docs/ui missing ${file}`);
  } else if (readFileSync(src, "utf8") !== readFileSync(dst, "utf8")) {
    bad(`docs/ui/${file} drifted from registry source`);
  }
}
if (failures === 0) pass(`${registryFiles.length} consumer-zero ui files match registry`);

// 2) utils parity
const utilsSrc = "packages/registry/lib/utils.ts";
const utilsDst = "apps/docs/lib/utils.ts";
if (!existsSync(utilsDst) || readFileSync(utilsSrc, "utf8") !== readFileSync(utilsDst, "utf8")) {
  bad("apps/docs/lib/utils.ts drifted from packages/registry/lib/utils.ts");
} else {
  pass("lib/utils.ts matches registry source");
}

// 2b) token parity: tokens.generated.css must equal packages/tokens/globals.css
// minus the tailwind import / dark variant (declared once in globals.css).
const tokensSrc = readFileSync("packages/tokens/globals.css", "utf8");
const expectedTokens = tokensSrc
  .replace(/^\s*@import\s+"tailwindcss";\s*$/m, "")
  .replace(/^\s*@custom-variant\s+dark\s*\(&:is\(\.dark \*\)\);\s*$/m, "")
  .trimStart();
const tokensDstPath = "apps/docs/app/tokens.generated.css";
if (!existsSync(tokensDstPath) || readFileSync(tokensDstPath, "utf8") !== expectedTokens) {
  bad("apps/docs/app/tokens.generated.css drifted from packages/tokens/globals.css");
} else {
  pass("tokens.generated.css matches packages/tokens/globals.css (transformed)");
}

// 3) tracked generated artifacts up to date
const trackedGenerated = [
  "apps/docs/lib/generated",
  "apps/docs/content/docs/components",
  "apps/docs/content/docs/blocks",
  "apps/docs/content/docs/agents",
];

function emptySections(mdx) {
  const lines = mdx.split(/\r?\n/);
  const empty = [];
  for (let i = 0; i < lines.length; i++) {
    const match = /^##\s+(.+)$/.exec(lines[i]);
    if (!match) continue;
    let hasContent = false;
    for (let j = i + 1; j < lines.length; j++) {
      const next = lines[j].trim();
      if (!next) continue;
      if (/^#{1,6}\s/.test(next)) break;
      hasContent = true;
      break;
    }
    if (!hasContent) empty.push(match[1]);
  }
  return empty;
}

let scannedMdx = 0;
for (const dir of ["apps/docs/content/docs/components", "apps/docs/content/docs/blocks"]) {
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".mdx"))) {
    const content = readFileSync(join(dir, file), "utf8");
    scannedMdx += 1;
    const empty = emptySections(content);
    if (empty.length > 0) {
      bad(`${dir}/${file} has empty contract section(s): ${empty.join(", ")}`);
    }
  }
}
if (scannedMdx > 0) pass(`${scannedMdx} generated component/block MDX files have no empty ## sections`);

// 4) public registry machine-readable artifacts match canonical sources
const publicRegistryDir = "apps/docs/public/r";
const registryJson = JSON.parse(readFileSync("packages/registry/registry.json", "utf8"));
const publicIndexPath = join(publicRegistryDir, "index.json");
if (!existsSync(publicIndexPath)) {
  bad("apps/docs/public/r/index.json missing after public registry build");
} else {
  const publicIndex = JSON.parse(readFileSync(publicIndexPath, "utf8"));
  const items = registryJson.items ?? [];
  const matches =
    Array.isArray(publicIndex) &&
    publicIndex.length === items.length &&
    publicIndex.every((entry, index) => entry.name === items[index].name && entry.type === items[index].type);
  if (matches) pass(`public registry index matches registry.json (${items.length} items)`);
  else bad("public registry index drifted from registry.json");
}
for (const file of ["contracts.json", "tokens.json", "rules.json"]) {
  const source = join("apps/docs/lib/generated", file);
  const target = join(publicRegistryDir, file);
  if (!existsSync(target) || readFileSync(source, "utf8") !== readFileSync(target, "utf8")) {
    bad(`public registry ${file} drifted from generated source`);
  } else {
    pass(`public registry ${file} matches generated source`);
  }
}

try {
  execSync(`git diff --quiet -- ${trackedGenerated.join(" ")}`, { stdio: "pipe" });
  pass("generated json/MDX are up to date (no git diff)");
} catch {
  const diff = execSync(`git diff --name-only -- ${trackedGenerated.join(" ")}`, {
    encoding: "utf8",
  });
  bad(`tracked generated artifacts are stale; rerun sync:all:\n${diff.trim()}`);
}

if (failures > 0) {
  console.error(`docs drift check: ${failures} failure(s)`);
  process.exit(1);
}
console.log("docs drift check OK");
