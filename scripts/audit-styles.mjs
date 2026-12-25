#!/usr/bin/env node
/**
 * Style / token integration audit for the docs site.
 *
 * NOTE: against the pre-#9 main this script is EXPECTED to FAIL (it is the
 * red baseline proving the gate can fail). Issue #9 makes it green and wires
 * it into scripts/verify.sh.
 */
import { existsSync, readFileSync } from "node:fs";

const checks = [];
const add = (name, ok) => checks.push([name, Boolean(ok)]);

function read(path) {
  return existsSync(path) ? readFileSync(path, "utf8") : "";
}

const globalsPath = "apps/docs/app/globals.css";
const globals = read(globalsPath);
const generated = read("apps/docs/app/tokens.generated.css");

// 1) tokens import chain / mapping
add("globals.css imports tailwindcss", globals.includes('@import "tailwindcss"'));
add("globals.css imports tokens.generated.css", globals.includes("tokens.generated.css"));
add(
  "Fumadocs -> tokens mapping (--color-fd-background -> var(--background))",
  globals.includes("--color-fd-background") && globals.includes("var(--background)")
);
const hasDarkAlphaBorder = (css) => {
  for (const match of css.matchAll(/\.dark\s*\{([^}]*)\}/g)) {
    if (/--(?:border|input):\s*oklch\([^)]*\/\s*(?:0?\.\d+|\d+%)\s*\)/.test(match[1])) return true;
  }
  return false;
};
add(
  "dark theme with alpha borders (in docs CSS chain)",
  hasDarkAlphaBorder(globals) || (globals.includes("tokens.generated.css") && hasDarkAlphaBorder(generated))
);

// 2) generated tokens
add("tokens.generated.css exists with --primary", generated.includes("--primary"));
add("tokens.generated.css has --z-tooltip", generated.includes("--z-tooltip"));

// effective docs CSS chain: globals + imported tokens file (if imported)
const chain = globals.includes("tokens.generated.css") ? `${globals}\n${generated}` : globals;
for (const primitive of ["--neutral-0:", "--neutral-950:", "--red-600:", "--green-600:", "--blue-600:"]) {
  add(`docs CSS chain defines primitive ${primitive.slice(0, -1)}`, chain.includes(primitive));
}

// 3) component rules
const button = read("packages/registry/components/ui/button.tsx");
add("button uses semantic bg-primary (no hex)", button.includes("bg-primary") && !/#[0-9a-f]{3,6}\b/i.test(button));
add("button has data-slot", button.includes('data-slot="button"'));
add("button has destructive variant", button.includes("destructive"));

// 4) docs layout / sidebar vertical & markdown styles
const layout = read("apps/docs/app/docs/layout.tsx");
const slugLayout = read("apps/docs/app/docs/[[...slug]]/layout.tsx");
const shellLayout = slugLayout || layout;
const sidebarNav = read("apps/docs/components/docs/sidebar-nav.tsx");
add("docs layout exists", layout.length > 0 && shellLayout.length > 0);
add("docs sidebar is vertical (flex-col)", shellLayout.includes("flex-col"));
add(
  "docs nav links are block-level",
  sidebarNav.includes("flex items-center") ||
    /<a[^>]*className="[^"]*\bblock\b/.test(shellLayout) ||
    shellLayout.includes("SidebarMenuButton")
);
add("markdown body styles exist", globals.includes(".markdown-body"));

console.log("\n=== AUDITORÍA DE ESTILOS ===\n");
let failed = 0;
for (const [name, ok] of checks) {
  if (!ok) failed += 1;
  console.log(`${ok ? "✅ PASS" : "❌ FAIL"} : ${name}`);
}
console.log(`\n${checks.length - failed}/${checks.length} checks passed`);
if (failed > 0) process.exit(1);
