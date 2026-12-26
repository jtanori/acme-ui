import fs from "node:fs";
import path from "node:path";

// ANSI colors for clean terminal output
const red = (s: string) => `\x1b[31m${s}\x1b[0m`;
const green = (s: string) => `\x1b[32m${s}\x1b[0m`;
const yellow = (s: string) => `\x1b[33m${s}\x1b[0m`;
const cyan = (s: string) => `\x1b[36m${s}\x1b[0m`;
const bold = (s: string) => `\x1b[1m${s}\x1b[0m`;

interface AuditResult {
  category: string;
  item: string;
  status: "PASS" | "FAIL" | "WARN" | "STUB";
  details?: string;
}

const results: AuditResult[] = [];
const ROOT = process.cwd();

function checkFile(relPath: string, minLines = 10): { exists: boolean; lines: number; content: string } {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return { exists: false, lines: 0, content: "" };
  const content = fs.readFileSync(full, "utf-8");
  const lines = content.split("\n").filter((l) => l.trim().length > 0).length;
  return { exists: true, lines, content };
}

function logResult(category: string, item: string, status: "PASS" | "FAIL" | "WARN" | "STUB", details?: string) {
  results.push({ category, item, status, details });
}

console.log(bold(cyan("\n=======================================================")));
console.log(bold(cyan("     ACME-UI SYSTEM AUDIT: COLD-TRUTH INSPECTOR       ")));
console.log(bold(cyan("=======================================================\n")));

// -----------------------------------------------------------------------------
// 1. SPEC & CONTRACTS AUDIT
// -----------------------------------------------------------------------------
const spec = checkFile("SPEC.md");
if (!spec.exists) {
  logResult("SPEC", "SPEC.md", "FAIL", "File is missing");
} else {
  let missingRules = 0;
  for (let i = 1; i <= 35; i++) {
    const rulePattern = new RegExp(`R${i}\\b`);
    if (!rulePattern.test(spec.content)) {
      missingRules++;
    }
  }
  if (missingRules === 0) {
    logResult("SPEC", "SPEC.md (R1–R35)", "PASS", "All 35 rules defined");
  } else {
    logResult("SPEC", "SPEC.md (R1–R35)", "FAIL", `${missingRules} rules missing from SPEC.md`);
  }
}

// -----------------------------------------------------------------------------
// 2. TOKENS AUDIT (globals.css)
// -----------------------------------------------------------------------------
const tokens = checkFile("packages/tokens/globals.css");
if (!tokens.exists) {
  logResult("Tokens", "packages/tokens/globals.css", "FAIL", "File missing");
} else {
  const requiredTokens = [
    "--background", "--foreground", "--card", "--card-foreground",
    "--primary", "--primary-foreground", "--destructive", "--destructive-foreground",
    "--success", "--success-foreground", "--warning", "--warning-foreground",
    "--info", "--info-foreground", "--z-sticky", "--z-modal", "--z-popover", "--z-tooltip"
  ];
  const missing = requiredTokens.filter((t) => !tokens.content.includes(t));
  if (missing.length === 0) {
    logResult("Tokens", "Semantic Token Coverage", "PASS", "All required tokens & Z-tiers present");
  } else {
    logResult("Tokens", "Semantic Token Coverage", "FAIL", `Missing: ${missing.join(", ")}`);
  }

  // Check dark mode alpha borders (R14)
  if (tokens.content.includes(".dark") && (tokens.content.includes("/ 10%") || tokens.content.includes("/ 15%"))) {
    logResult("Tokens", "R14 Dark Alpha Borders", "PASS", "Found alpha border in dark theme");
  } else {
    logResult("Tokens", "R14 Dark Alpha Borders", "WARN", "Dark borders may not be using alpha opacity");
  }
}

// -----------------------------------------------------------------------------
// 3. REGISTRY INVENTORY & STUB DETECTION (41 Items)
// -----------------------------------------------------------------------------
const regJson = checkFile("packages/registry/registry.json");
if (!regJson.exists) {
  logResult("Registry", "registry.json", "FAIL", "registry.json missing");
} else {
  try {
    const parsed = JSON.parse(regJson.content);
    const items = parsed.items || [];
    logResult("Registry", "Item Count", items.length === 41 ? "PASS" : "FAIL", `Found ${items.length} of 41 items`);

    // Audit each item file
    const EXPECTED_UI = [
      "spinner", "button", "input", "textarea", "label", "badge", "avatar", "skeleton",
      "separator", "checkbox", "switch", "kbd", "input-group", "form-field", "select", "breadcrumb",
      "card", "popover", "tooltip", "dialog", "alert-dialog", "dropdown-menu", "sheet",
      "empty", "error-state", "data-state", "table", "tabs", "page", "sidebar", "sonner"
    ];

    const EXPECTED_BLOCKS = [
      "shell", "crud", "empty-first", "dashboard", "master-detail", "three-column", "settings", "auth"
    ];

    for (const name of EXPECTED_UI) {
      const p = path.join("packages/registry/components/ui", `${name}.tsx`);
      const f = checkFile(p);
      if (!f.exists) {
        logResult("UI Component", name, "FAIL", `Missing: ${p}`);
      } else if (f.lines < 15 || f.content.includes("TODO") || f.content.includes("// implement")) {
        logResult("UI Component", name, "STUB", `Only ${f.lines} lines or contains TODO`);
      } else {
        // Invariant R1 check: no raw hex
        const hasHex = /#(?:[0-9a-fA-F]{3}){1,2}\b/.test(f.content);
        // Invariant R11 check: data-slot present
        const hasDataSlot = f.content.includes('data-slot="');
        if (hasHex) {
          logResult("UI Component", name, "WARN", `Violates R1: contains raw hex color`);
        } else if (!hasDataSlot && !["spinner", "separator"].includes(name)) {
          logResult("UI Component", name, "WARN", `Violates R11: missing data-slot`);
        } else {
          logResult("UI Component", name, "PASS", `${f.lines} lines`);
        }
      }
    }

    for (const name of EXPECTED_BLOCKS) {
      // Check block dir
      const blockDir = path.join(ROOT, "packages/registry/blocks", name);
      if (!fs.existsSync(blockDir)) {
        logResult("Block", name, "FAIL", `Directory missing: packages/registry/blocks/${name}`);
      } else {
        const files = fs.readdirSync(blockDir);
        if (files.length === 0) {
          logResult("Block", name, "STUB", "Directory is empty");
        } else {
          logResult("Block", name, "PASS", `${files.length} files`);
        }
      }
    }
  } catch (err: any) {
    logResult("Registry", "registry.json parse", "FAIL", err.message);
  }
}

// -----------------------------------------------------------------------------
// 4. CONTRACTS (31 Markdown files)
// -----------------------------------------------------------------------------
const contractsDir = path.join(ROOT, "packages/registry/contracts");
if (!fs.existsSync(contractsDir)) {
  logResult("Contracts", "packages/registry/contracts", "FAIL", "Contracts directory missing");
} else {
  const contracts = fs.readdirSync(contractsDir).filter((f) => f.endsWith(".md"));
  logResult(
    "Contracts",
    "Contracts Count",
    contracts.length >= 31 ? "PASS" : "FAIL",
    `Found ${contracts.length} of 31 contracts`
  );
}

// -----------------------------------------------------------------------------
// 5. CONSUMER-ZERO & DOCS AUDIT
// -----------------------------------------------------------------------------
const docsPagesDir = path.join(ROOT, "apps/docs/content/docs");
if (!fs.existsSync(docsPagesDir)) {
  logResult("Docs", "content/docs", "FAIL", "apps/docs/content/docs missing");
} else {
  const foundationPages = [
    "getting-started.mdx", "installation.mdx", "architecture.mdx",
    "tokens.mdx", "theming.mdx", "surfaces.mdx", "states.mdx",
    "rules.mdx", "distribution.mdx", "migration.mdx", "changelog.mdx"
  ];

  for (const page of foundationPages) {
    const f = checkFile(path.join("apps/docs/content/docs", page));
    if (!f.exists) {
      logResult("Docs Foundation", page, "FAIL", "Missing MDX");
    } else if (f.lines < 15) {
      logResult("Docs Foundation", page, "STUB", `Only ${f.lines} lines`);
    } else {
      logResult("Docs Foundation", page, "PASS", `${f.lines} lines`);
    }
  }

  // Consumer-zero check: scan apps/docs/components for illegal imports
  const docsCompDir = path.join(ROOT, "apps/docs/components");
  if (fs.existsSync(docsCompDir)) {
    let illegalImports = 0;
    const scanDir = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) scanDir(full);
        else if (entry.isFile() && /\.(tsx|ts)$/.test(entry.name)) {
          const c = fs.readFileSync(full, "utf-8");
          if (c.includes("packages/registry") || c.includes("../../packages/registry")) {
            illegalImports++;
          }
        }
      }
    };
    scanDir(docsCompDir);
    if (illegalImports === 0) {
      logResult("Consumer-Zero", "Import Hygiene", "PASS", "No illegal imports to packages/registry");
    } else {
      logResult("Consumer-Zero", "Import Hygiene", "FAIL", `Found ${illegalImports} illegal relative imports to registry`);
    }
  }
}

// -----------------------------------------------------------------------------
// 6. HEALTH & DISTRIBUTION CHECK
// -----------------------------------------------------------------------------
const healthRoute = checkFile("apps/docs/app/api/health/route.ts");
logResult("Distribution", "/api/health endpoint", healthRoute.exists ? "PASS" : "FAIL");

const dockerfile = checkFile("Dockerfile");
logResult("DevOps", "Dockerfile", dockerfile.exists ? "PASS" : "FAIL");

const syncScript = checkFile("apps/docs/scripts/docs-sync.ts");
logResult("Tooling", "docs-sync script", syncScript.exists ? "PASS" : "FAIL");

// -----------------------------------------------------------------------------
// SUMMARY & SCORECARD
// -----------------------------------------------------------------------------
console.log("\n" + bold("DETAILED AUDIT SCORECARD:\n"));
let passes = 0, fails = 0, stubs = 0, warns = 0;

for (const r of results) {
  let badge = green("[PASS]");
  if (r.status === "FAIL") { badge = red("[FAIL]"); fails++; }
  else if (r.status === "STUB") { badge = red("[STUB]"); stubs++; }
  else if (r.status === "WARN") { badge = yellow("[WARN]"); warns++; }
  else { passes++; }

  const details = r.details ? ` (${r.details})` : "";
  console.log(` ${badge} ${bold(r.category.padEnd(16))} : ${r.item}${details}`);
}

const total = passes + fails + stubs + warns;
const score = Math.round((passes / total) * 100);

console.log(bold("\n-------------------------------------------------------"));
console.log(bold(`TOTAL SCORE: ${score >= 90 ? green(`${score}%`) : score >= 70 ? yellow(`${score}%`) : red(`${score}%`)}`));
console.log(`Passed: ${green(String(passes))} | Failed: ${red(String(fails))} | Stubs: ${red(String(stubs))} | Warnings: ${yellow(String(warns))}`);
console.log(bold("-------------------------------------------------------\n"));

if (fails > 0 || stubs > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
