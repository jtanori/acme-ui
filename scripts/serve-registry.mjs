#!/usr/bin/env node
/**
 * Serve an immutable snapshot of the built registry JSON over HTTP with CORS.
 *
 * Unlike `pnpm dev` (which runs predev/sync against the mutable working tree),
 * this copies `packages/registry/dist/r/*.json` into a dedicated snapshot
 * directory and serves only that copy. Parallel development can keep changing
 * the repo without interrupting consumer pulls.
 *
 * Usage:
 *   pnpm --filter registry build
 *   node scripts/serve-registry.mjs --port 3100
 *   node scripts/serve-registry.mjs --build --port 3100
 *   node scripts/serve-registry.mjs --source packages/registry/dist/r --out artifacts/registry-snapshot --port 3100
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const argv = process.argv.slice(2);

function readFlag(name, fallback) {
  const index = argv.indexOf(`--${name}`);
  if (index === -1) return fallback;
  const value = argv[index + 1];
  if (!value || value.startsWith("--")) throw new Error(`--${name} requires a value`);
  return value;
}

const shouldBuild = argv.includes("--build");
const sourceDir = path.resolve(ROOT, readFlag("source", "packages/registry/dist/r"));
const snapshotDir = path.resolve(ROOT, readFlag("out", "artifacts/registry-snapshot"));
const host = readFlag("host", "127.0.0.1");
const port = Number(readFlag("port", "3100"));
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error(`invalid --port: ${readFlag("port", "3100")}`);
}

if (shouldBuild) {
  console.log("Building registry before snapshot...");
  execFileSync("pnpm", ["--filter", "registry", "build"], { cwd: ROOT, stdio: "inherit" });
}

if (!existsSync(sourceDir)) {
  console.error(`Registry output not found: ${path.relative(ROOT, sourceDir)}`);
  console.error("Run `pnpm --filter registry build` (or pass --build) first.");
  process.exit(1);
}

const jsonFiles = readdirSync(sourceDir).filter((file) => file.endsWith(".json"));
if (jsonFiles.length === 0) {
  console.error(`No registry JSON files found in ${path.relative(ROOT, sourceDir)}`);
  process.exit(1);
}

rmSync(snapshotDir, { recursive: true, force: true });
mkdirSync(snapshotDir, { recursive: true });
for (const file of jsonFiles) {
  copyFileSync(path.join(sourceDir, file), path.join(snapshotDir, file));
}
console.log(`Snapshot: ${path.relative(ROOT, snapshotDir)} (${jsonFiles.length} files, immutable copy)`);

const server = createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  const requestPath = decodeURIComponent(url.pathname);

  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800");

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== "GET") {
    res.statusCode = 405;
    res.end("method not allowed");
    return;
  }

  const relative = requestPath.startsWith("/r/")
    ? requestPath.slice(3)
    : requestPath.replace(/^\/+/, "");
  if (!relative.endsWith(".json") || relative.includes("..") || relative.includes("/")) {
    res.statusCode = 404;
    res.end("not found");
    return;
  }

  const filePath = path.join(snapshotDir, relative);
  if (!existsSync(filePath)) {
    res.statusCode = 404;
    res.end("not found");
    return;
  }

  res.statusCode = 200;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(readFileSync(filePath));
});

server.listen(port, host, () => {
  const address = server.address();
  const actualPort = typeof address === "object" && address ? address.port : port;
  console.log(`Registry snapshot URL: http://${host}:${actualPort}/r/index.json`);
  console.log(`Install example: npx shadcn@latest add http://${host}:${actualPort}/r/button.json`);
});

function shutdown() {
  server.close(() => process.exit(0));
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
