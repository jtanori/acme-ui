#!/usr/bin/env node
/**
 * Full-page screenshots of the docs site in light and dark themes.
 *
 * Requires a previous `pnpm --filter docs build` and Playwright Chromium
 * (`pnpm exec playwright install chromium`). Used by
 * .github/workflows/screenshots.yml (manual workflow_dispatch).
 */
import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";
import { existsSync, mkdirSync } from "node:fs";
import { chromium } from "playwright";

const DOCS_DIR = path.resolve("apps/docs");
const NEXT_BIN = path.join(DOCS_DIR, "node_modules", "next", "dist", "bin", "next");
const OUT_DIR = path.resolve("artifacts/screenshots");

if (!existsSync(path.join(DOCS_DIR, ".next", "BUILD_ID"))) {
  console.error("screenshots: missing apps/docs/.next build — run `pnpm --filter docs build` first");
  process.exit(1);
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

const port = await getFreePort();
const base = `http://127.0.0.1:${port}`;
const child = spawn(process.execPath, [NEXT_BIN, "start", "-p", String(port), "-H", "127.0.0.1"], {
  cwd: DOCS_DIR,
  env: { ...process.env, NODE_ENV: "production" },
  stdio: ["ignore", "pipe", "pipe"],
});
let logs = "";
let ready = false;
let exited = false;
child.once("exit", () => { exited = true; });
child.once("error", () => { exited = true; });
child.stdout.on("data", (d) => {
  logs += d.toString();
  if (/Ready in/i.test(logs)) ready = true;
});
child.stderr.on("data", (d) => { logs += d.toString(); });

function cleanup() {
  if (!child.killed) child.kill("SIGTERM");
}
process.on("SIGINT", () => { cleanup(); process.exit(130); });
process.on("SIGTERM", () => { cleanup(); process.exit(143); });

async function waitReady() {
  const start = Date.now();
  while (Date.now() - start < 60000) {
    if (exited) {
      throw new Error(`server exited before ready\n${logs.split("\n").slice(-10).join("\n")}`);
    }
    // Require OUR child to report Ready before trusting HTTP 200.
    if (ready) {
      try {
        const res = await fetch(`${base}/api/health`, { signal: AbortSignal.timeout(3000) });
        if (res.status === 200) return;
      } catch {
        /* retry */
      }
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`server not ready in time\n${logs.split("\n").slice(-10).join("\n")}`);
}

const ROUTES = [
  ["landing", "/"],
  ["tokens", "/docs/tokens"],
  ["button", "/docs/components/button"],
  ["rules", "/docs/rules"],
];

try {
  await waitReady();
  mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch();
  try {
    for (const theme of ["light", "dark"]) {
      const context = await browser.newContext({
        viewport: { width: 1280, height: 900 },
        colorScheme: theme,
      });
      const page = await context.newPage();
      for (const [name, route] of ROUTES) {
        if (exited) throw new Error("server exited during screenshots");
        const response = await page.goto(`${base}${route}`, { waitUntil: "networkidle", timeout: 60000 });
        if (!response || response.status() !== 200) {
          throw new Error(`GET ${route} returned ${response ? response.status() : "no response"}`);
        }
        await page.waitForTimeout(300);
        const file = path.join(OUT_DIR, `${name}-${theme}.png`);
        await page.screenshot({ path: file, fullPage: true });
        console.log(`  ✓ ${file}`);
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
  console.log("screenshots OK");
} catch (err) {
  console.error(`screenshots failed: ${err.message}`);
  process.exitCode = 1;
} finally {
  cleanup();
}
