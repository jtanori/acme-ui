#!/usr/bin/env node
/**
 * Validate a consumer/theme CSS file against the ACME theme contract.
 *
 * Usage:
 *   node scripts/check-theme.mjs packages/registry/themes/base.css
 *   node scripts/check-theme.mjs path/to/theme.css --light-only
 *   node scripts/check-theme.mjs path/to/theme.css --manifest path/to/theme-contract.json
 *
 * Checks:
 *  - every required token/mapping is declared;
 *  - required contrast pairs (R5) pass in light, and in dark when present;
 *  - light-only themes must pass --light-only and have no .dark requirement.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const argv = process.argv.slice(2);
function readFlag(name) {
  const index = argv.indexOf(`--${name}`);
  if (index === -1) return undefined;
  const value = argv[index + 1];
  if (!value || value.startsWith("--")) throw new Error(`--${name} requires a value`);
  return value;
}

const lightOnly = argv.includes("--light-only");
const manifestArg = readFlag("manifest");
const cssArg = argv.find((arg, index) => !arg.startsWith("--") && argv[index - 1] !== "--manifest");
if (!cssArg) {
  console.error("Usage: node scripts/check-theme.mjs <theme.css> [--light-only] [--manifest theme-contract.json]");
  process.exit(1);
}
const cssPath = path.resolve(process.cwd(), cssArg);
const manifestPath = manifestArg
  ? path.resolve(process.cwd(), manifestArg)
  : existsSync(path.join(path.dirname(cssPath), "theme-contract.json"))
    ? path.join(path.dirname(cssPath), "theme-contract.json")
    : path.join(ROOT, "packages/tokens/theme-contract.json");

if (!existsSync(cssPath)) {
  console.error(`Theme CSS not found: ${cssPath}`);
  process.exit(1);
}
if (!existsSync(manifestPath)) {
  console.error(`Theme contract manifest not found: ${manifestPath}`);
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const rawCss = readFileSync(cssPath, "utf8");
const css = rawCss.replace(/\/\*[\s\S]*?\*\//g, "");

function parseVars(block) {
  const vars = {};
  for (const match of block.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
    vars[`--${match[1]}`] = match[2].trim();
  }
  return vars;
}
function collectBlocks(pattern) {
  const vars = {};
  for (const match of css.matchAll(pattern)) Object.assign(vars, parseVars(match[1]));
  return vars;
}

const rootVars = collectBlocks(/:root\s*\{([^}]*)\}/g);
const darkBlocks = Array.from(css.matchAll(/\.dark\s*\{([^}]*)\}/g));
const darkVars = { ...rootVars };
for (const match of darkBlocks) Object.assign(darkVars, parseVars(match[1]));

const declared = new Set(Array.from(css.matchAll(/(--[\w-]+)\s*:/g)).map((match) => match[1]));
const missingRequired = manifest.required.filter((token) => !declared.has(token));

const errors = [];
if (missingRequired.length > 0) {
  errors.push(`missing required tokens/mappings (${missingRequired.length}): ${missingRequired.join(", ")}`);
}

function resolveVar(value, vars, depth = 0) {
  if (!value || depth > 12) return null;
  const match = value.match(/^var\(\s*(--[\w-]+)\s*(?:,\s*([^)]+))?\)$/);
  if (match) {
    const resolved = vars[match[1]] ?? match[2];
    return resolved ? resolveVar(resolved, vars, depth + 1) : null;
  }
  return value;
}

function parseColor(value) {
  const v = value.trim().toLowerCase();
  if (v.startsWith("#")) {
    const hex = v.slice(1);
    if (hex.length === 3) return [0, 1, 2].map((i) => parseInt(hex[i] + hex[i], 16) / 255);
    if (hex.length === 6) return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    return null;
  }
  const rgb = v.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
  if (rgb) return [1, 2, 3].map((i) => Number(rgb[i]) / 255);
  const oklch = v.match(/^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\s*\)$/);
  if (oklch) {
    if (oklch[4] !== undefined && Number(oklch[4]) !== 1) return null;
    const l = Number(oklch[1]);
    const c = Number(oklch[2]);
    const h = (Number(oklch[3]) * Math.PI) / 180;
    const a = c * Math.cos(h);
    const b = c * Math.sin(h);
    const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = l - 0.0894841775 * a - 1.291485548 * b;
    const l3 = l_ ** 3;
    const m3 = m_ ** 3;
    const s3 = s_ ** 3;
    const r = 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
    const g = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
    const bl = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;
    return [r, g, bl].map((channel) => (channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055));
  }
  return null;
}

function luminance(rgb) {
  const [r, g, b] = rgb.map((channel) => {
    const c = Math.min(1, Math.max(0, channel));
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrastRatio(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const hasDark = darkBlocks.length > 0;
if (!hasDark && !lightOnly) {
  errors.push("theme has no .dark block; pass --light-only if dark mode is intentionally unsupported");
}
const themes = [["light", rootVars]];
if (hasDark) themes.push(["dark", darkVars]);

for (const [theme, vars] of themes) {
  for (const [bg, fg, minimum] of manifest.contrastPairs ?? []) {
    const bgValue = resolveVar(vars[`--${bg}`], vars);
    const fgValue = resolveVar(vars[`--${fg}`], vars);
    if (!bgValue || !fgValue) {
      errors.push(`${theme}: could not resolve --${bg} or --${fg}`);
      continue;
    }
    const bgColor = parseColor(bgValue);
    const fgColor = parseColor(fgValue);
    if (!bgColor || !fgColor) {
      errors.push(`${theme}: could not evaluate contrast for --${bg} (${bgValue}) or --${fg} (${fgValue})`);
      continue;
    }
    const ratio = contrastRatio(bgColor, fgColor);
    if (ratio < minimum) {
      errors.push(`${theme}: --${bg}/--${fg} contrast ${ratio.toFixed(2)} < ${minimum}:1`);
    }
  }
}

if (errors.length > 0) {
  console.error(`✗ theme contract check failed for ${path.relative(process.cwd(), cssPath)}\n`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
console.log(`✓ theme contract OK: ${path.relative(process.cwd(), cssPath)} (${manifest.required.length} required tokens, ${themes.length} theme${themes.length === 1 ? "" : "s"})`);
