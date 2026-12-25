#!/usr/bin/env node
/**
 * Token leakage / arbitrary class guardrail.
 *
 * Audits source files (excluding consumer-zero generated copies) for:
 *  - hardcoded HEX utility colors
 *  - arbitrary radius / typography / dimension classes (`...-[Npx]`)
 *  - fractional spacing classes outside the 4px grid in docs/landing
 *
 * Usage:
 *   node scripts/audit-token-leakage.mjs
 *   node scripts/audit-token-leakage.mjs --strict
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const strict = process.argv.includes("--strict");

const targetDirs = [
  path.join(root, "packages"),
  path.join(root, "apps/docs/app"),
  path.join(root, "apps/docs/components"),
  path.join(root, "apps/docs/lib"),
];

const extensions = [".tsx", ".ts", ".jsx", ".js"];

// Generated consumer-zero copies are validated by drift/consumer-zero checks.
const excludedPaths = [
  "apps/docs/components/ui",
  "apps/docs/lib/utils.ts",
  "apps/docs/app/tokens.generated.css",
];

const arbitraryPatterns = [
  {
    category: "Colores HEX hardcodeados",
    regex: /(?:bg|text|border(?:-[trblxyse])?|ring(?:-offset)?|fill|stroke|from|to|via)-\[#[0-9a-fA-F]{3,8}\]/g,
    hint: "Usar tokens semánticos (bg-primary, text-muted-foreground, border-border, etc.)",
  },
  {
    category: "Radios arbitrarios",
    regex: /rounded(?:-[trblse]{1,2})?-\[\d+px\]/g,
    hint: "Usar escala de radios: rounded-xs (4px), rounded-sm (6px), rounded-md (8px), rounded-lg (10px), rounded-xl (14px)",
  },
  {
    category: "Tipografía arbitraria",
    regex: /text-\[\d+px\]/g,
    hint: "Usar escala canónica R8: text-xs (12px), text-sm (14px), text-xl (20px), text-2xl (24px), text-4xl (36px)",
  },
  {
    category: "Dimensiones / padding / margen arbitrarios",
    regex: /(?:min-h|min-w|max-h|max-w|gap-x|gap-y|size|h|w|px|py|pt|pb|pl|pr|mx|my|mt|mb|ml|mr|p|m|gap)-\[\d+px\]/g,
    hint: "Alinear al grid base de 4px de Tailwind (ej. h-14 en vez de h-[56px], min-h-56 en vez de min-h-[220px])",
  },
];

const fractionPattern = {
  category: "Fracciones fuera de Grid en docs/landing",
  regex: /(?:size|gap-x|gap-y|gap|space-y|space-x|px|py|pt|pb|pl|pr|mx|my|mt|mb|ml|mr|p|m|w|h)-(?:0\.5|1\.5|2\.5|3\.5)\b/g,
  hint: "Evitar medios pasos en docs/landing; usar enteros del grid 4px (gap-2, size-4, py-1, etc.)",
};

function isExcluded(relPath) {
  return excludedPaths.some(
    (excluded) => relPath === excluded || relPath.startsWith(`${excluded}/`)
  );
}

function isDocsOrLanding(relPath) {
  return relPath.startsWith("apps/docs/app/") || relPath.startsWith("apps/docs/components/");
}

function getFilesRecursively(dir) {
  if (!fs.existsSync(dir)) return [];
  let results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", ".next", "dist"].includes(entry.name)) continue;
      results = results.concat(getFilesRecursively(fullPath));
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      results.push(fullPath);
    }
  }
  return results;
}

console.log("================================================================================");
console.log("🔍 AUDITORÍA DE FUGA DE TOKENS Y CLASES ARBITRARIAS (ACME-UI)");
console.log("================================================================================");
console.log(strict ? "Modo: strict (falla con cualquier infracción)\n" : "Modo: reporte\n");

let totalIssues = 0;
const issuesByFile = new Map();
const countByCategory = {};

for (const pattern of [...arbitraryPatterns, fractionPattern]) {
  countByCategory[pattern.category] = 0;
}

for (const dir of targetDirs) {
  for (const file of getFilesRecursively(dir)) {
    const relPath = path.relative(root, file).split(path.sep).join("/");
    if (isExcluded(relPath)) continue;

    const content = fs.readFileSync(file, "utf-8");
    const patterns = isDocsOrLanding(relPath)
      ? [...arbitraryPatterns, fractionPattern]
      : arbitraryPatterns;

    for (const pattern of patterns) {
      const matches = content.match(pattern.regex);
      if (!matches) continue;

      totalIssues += matches.length;
      countByCategory[pattern.category] += matches.length;
      if (!issuesByFile.has(relPath)) issuesByFile.set(relPath, []);
      issuesByFile.get(relPath).push({
        category: pattern.category,
        matches: Array.from(new Set(matches)),
        hint: pattern.hint,
      });
    }
  }
}

console.log("📊 RESUMEN POR TIPO DE INFRACCIÓN:");
for (const [category, count] of Object.entries(countByCategory)) {
  const icon = count === 0 ? "✓" : "⚠️";
  console.log(`   ${icon} ${category.padEnd(48)}: ${count} ocurrencias`);
}
console.log(`\n   TOTAL DE INFRACCIONES DETECTADAS: ${totalIssues}\n`);

if (issuesByFile.size === 0) {
  console.log("🎉 Sin valores arbitrarios ni fracciones fuera de grid en docs/landing.");
} else {
  console.log("================================================================================");
  console.log("📁 DETALLE DE ARCHIVOS AFECTADOS:");
  console.log("================================================================================\n");
  const sorted = Array.from(issuesByFile.entries()).sort(
    (a, b) =>
      b[1].reduce((acc, curr) => acc + curr.matches.length, 0) -
      a[1].reduce((acc, curr) => acc + curr.matches.length, 0)
  );
  for (const [file, issues] of sorted) {
    console.log(`📄 ${file}:`);
    for (const issue of issues) {
      console.log(`   • [${issue.category}] -> Encontrados: ${issue.matches.join(", ")}`);
      console.log(`     💡 Guía: ${issue.hint}`);
    }
    console.log("");
  }
}

console.log("================================================================================");
console.log("🏁 FIN DEL REPORTE");
console.log("================================================================================\n");

if (strict && totalIssues > 0) {
  console.error(`✗ token leakage audit failed: ${totalIssues} infracción(es)`);
  process.exit(1);
}
