#!/usr/bin/env node
/**
 * Guardrail de copy hardcodeada en componentes/bloques del registry (#203).
 *
 * Detecta copy de UI literal (aria-label/placeholder/title/alt, sr-only y texto
 * JSX visible) fuera de los catálogos `default*Messages`; las excepciones deben
 * estar justificadas en scripts/copy-audit-allowlist.json.
 */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const ALLOWLIST_PATH = path.join(ROOT, "scripts", "copy-audit-allowlist.json");
const allowlist = JSON.parse(readFileSync(ALLOWLIST_PATH, "utf8"));

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.isFile() && entry.name.endsWith(".tsx")) out.push(full);
  }
  return out;
}

const files = [
  ...walk(path.join(ROOT, "packages/registry/components/ui")),
  ...walk(path.join(ROOT, "packages/registry/blocks")),
].sort();

const patterns = [
  {
    type: "attr",
    regex: /(?:aria-label|placeholder|title|alt)="([^"]*[A-Za-zÁÉÍÓÚÜáéíóúüñ][^"]*)"/g,
  },
  {
    type: "sr-only",
    regex: /<span[^>]*className="[^"]*sr-only[^"]*"[^>]*>\s*([^<{][^<]*?)\s*<\/span>/g,
  },
  {
    type: "jsx-text",
    regex: />\s*([A-Za-zÁÉÍÓÚÜáéíóúüñ][^<>{}\n]{1,80})\s*</g,
  },
];

function lineOf(source, index) {
  return source.slice(0, index).split("\n").length;
}

function isAllowlisted(rel, value) {
  return allowlist.some(
    (entry) => entry.file === rel && new RegExp(entry.pattern).test(value.trim())
  );
}

const findings = [];
let allowlistedCount = 0;

for (const file of files) {
  const rel = path.relative(ROOT, file).replaceAll(path.sep, "/");
  const source = readFileSync(file, "utf8");
  const seen = new Set();
  for (const { type, regex } of patterns) {
    regex.lastIndex = 0;
    for (const match of source.matchAll(regex)) {
      const value = match[1]?.trim();
      if (!value) continue;
      if (type === "jsx-text" && /[|?=(){};]|=>/.test(value)) continue;
      if (type === "jsx-text" && /^[\w.-]+$/.test(value) && !/[ÁÉÍÓÚÜáéíóúüñ]/.test(value) && value.length < 3) continue;
      const line = lineOf(source, match.index ?? 0);
      const key = `${type}:${line}:${value}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (isAllowlisted(rel, value)) {
        allowlistedCount += 1;
      } else {
        findings.push({ file: rel, line, type, value });
      }
    }
  }
}

if (findings.length > 0) {
  console.error(`✗ copy audit failed: ${findings.length} hardcoded UI copy finding(s)`);
  for (const finding of findings) {
    console.error(`  ${finding.file}:${finding.line} [${finding.type}] "${finding.value}"`);
  }
  console.error("Mueve la copy a default*Messages o añade una entrada justificada a scripts/copy-audit-allowlist.json.");
  process.exit(1);
}

console.log(
  `✓ copy audit OK — ${files.length} files, 0 unallowlisted, ${allowlistedCount} allowlisted`
);
