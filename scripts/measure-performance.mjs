#!/usr/bin/env node
/**
 * Baseline de performance estático y reproducible para #192 (sin build pesado).
 * Mide frontera cliente de docs, artefactos /r/* gzip (pretty vs minificado) y
 * bytes gzip de componentes/bloques por closure de registryDependencies.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const gzip = (buf) => gzipSync(buf, { level: 9 }).length;

function walk(dir, exts) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".next") continue;
      out.push(...walk(full, exts));
    } else if (exts.test(entry.name)) out.push(full);
  }
  return out;
}

const docsFiles = walk(path.join(ROOT, "apps/docs"), /\.(tsx?|mjs|css|json|mdx)$/);
let totalBytes = 0;
let clientFiles = 0;
let clientBytes = 0;
const largestClient = [];
for (const file of docsFiles) {
  const src = readFileSync(file, "utf8");
  const bytes = Buffer.byteLength(src);
  totalBytes += bytes;
  if (/^\s*["']use client["'];?/m.test(src)) {
    clientFiles += 1;
    clientBytes += bytes;
    largestClient.push({ file: path.relative(ROOT, file), bytes });
  }
}

const artifacts = [
  "apps/docs/lib/generated/catalog.json",
  "apps/docs/lib/generated/contracts.json",
  "apps/docs/lib/generated/tokens.json",
  "apps/docs/lib/generated/rules.json",
  "apps/docs/public/r/index.json",
  "apps/docs/public/r/contracts.json",
  "apps/docs/public/r/tokens.json",
  "apps/docs/public/r/rules.json",
];
const artifactReport = artifacts.map((rel) => {
  const raw = readFileSync(path.join(ROOT, rel), "utf8");
  const minified = JSON.stringify(JSON.parse(raw));
  return {
    file: rel,
    raw: Buffer.byteLength(raw),
    gzipPretty: gzip(Buffer.from(raw)),
    gzipMinified: gzip(Buffer.from(minified)),
  };
});

const registry = JSON.parse(readFileSync(path.join(ROOT, "packages/registry/registry.json"), "utf8"));
const byName = new Map(registry.items.map((item) => [item.name, item]));
const itemSizes = registry.items
  .map((item) => {
    let raw = "";
    for (const file of item.files ?? []) {
      const full = path.join(ROOT, "packages/registry", file.path);
      if (existsSync(full)) raw += readFileSync(full, "utf8");
    }
    return {
      name: item.name,
      type: item.type,
      raw: Buffer.byteLength(raw),
      gzip: gzip(Buffer.from(raw)),
    };
  })
  .filter((item) => item.raw > 0);

function closure(names) {
  const seen = new Set();
  const queue = [...names];
  while (queue.length) {
    const name = queue.pop();
    if (seen.has(name)) continue;
    const item = byName.get(name);
    if (!item) continue;
    seen.add(name);
    for (const dep of item.registryDependencies ?? []) {
      queue.push(dep.replace(/^@acme\//, ""));
    }
  }
  return [...seen];
}
function closureSize(name) {
  let raw = "";
  for (const dep of closure([name])) {
    for (const file of byName.get(dep)?.files ?? []) {
      const full = path.join(ROOT, "packages/registry", file.path);
      if (existsSync(full)) raw += readFileSync(full, "utf8");
    }
  }
  return { name, items: closure([name]).length, gzip: gzip(Buffer.from(raw)) };
}

const report = {
  generatedAt: new Date().toISOString(),
  docsClientBoundary: {
    files: docsFiles.length,
    totalBytes,
    clientFiles,
    clientBytes,
    clientSharePct: Number(((clientBytes / totalBytes) * 100).toFixed(1)),
    largestClient: largestClient.sort((a, b) => b.bytes - a.bytes).slice(0, 5),
  },
  artifacts: artifactReport,
  registry: {
    items: registry.items.length,
    ui: itemSizes.filter((item) => item.type === "registry:ui"),
    blocks: itemSizes.filter((item) => item.type === "registry:block"),
  },
  closures: [
    "button",
    "dialog",
    "combobox",
    "public-pages",
    "shell",
    "dashboard",
    "crud",
    "settings",
  ].map(closureSize),
};

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`docs client boundary: ${report.docsClientBoundary.clientFiles}/${report.docsClientBoundary.files} files, ${report.docsClientBoundary.clientSharePct}% bytes`);
  for (const item of report.artifacts) {
    console.log(`${item.file}: gzip ${item.gzipPretty} B (minified ${item.gzipMinified} B, -${item.gzipPretty - item.gzipMinified} B)`);
  }
  for (const group of ["ui", "blocks"]) {
    const list = report.registry[group];
    console.log(`${group}: ${list.length} items, max gzip ${Math.max(...list.map((i) => i.gzip))} B (${list.sort((a, b) => b.gzip - a.gzip)[0].name})`);
  }
  for (const item of report.closures) console.log(`closure ${item.name}: ${item.items} items, gzip ${item.gzip} B`);
}
