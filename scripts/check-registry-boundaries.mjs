#!/usr/bin/env node
/**
 * Registry boundary guard: `packages/registry` must stay framework/router
 * neutral. Next-specific adapters live in `apps/docs` / consumer examples.
 */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const REGISTRY_DIR = path.join(ROOT, "packages", "registry");
const EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);
const IMPORT_PATTERN = /\b(?:from\s+|import\s*\(|require\s*\(|export\s+[^;]*?from\s*)["']next(?:\/[^"']*)?["']/g;

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (EXTENSIONS.has(path.extname(entry.name))) files.push(full);
  }
  return files;
}

const violations = [];
for (const file of walk(REGISTRY_DIR)) {
  const source = readFileSync(file, "utf8");
  const matches = Array.from(source.matchAll(IMPORT_PATTERN));
  for (const match of matches) {
    const line = source.slice(0, match.index).split("\n").length;
    violations.push(`${path.relative(ROOT, file)}:${line} — ${match[0].trim()}`);
  }
}

if (violations.length > 0) {
  console.error("✗ registry boundary violation: packages/registry must not import next/*\n");
  for (const violation of violations) console.error(`  ${violation}`);
  console.error("\nMove Next/router wiring to apps/docs or a consumer example.");
  process.exit(1);
}

console.log(`✓ registry boundary OK: no next/* imports in packages/registry`);
