#!/usr/bin/env node
/**
 * Bundle budget gate: per-route gzipped JS + CSS, measured in the browser.
 *
 * The number that matters for a docs site is what the visitor downloads, so this
 * reads `PerformanceResourceTiming` (`encodedBodySize` = what crossed the wire,
 * `decodedBodySize` = the uncompressed figure, kept in the report for context)
 * after a real navigation instead of parsing a bundler manifest. That keeps the
 * gate independent of the bundler internals: Turbopack's build manifest has no
 * per-route chunk graph, and a manifest-based sum would also miss chunks pulled
 * in by a client component's dynamic import.
 *
 * Requires a previous `pnpm --filter docs build`. Budgets live in
 * scripts/bundle-budget.json; `--update` rewrites them from the current build, so
 * a deliberate size change is one reviewed diff instead of a game of golf.
 *
 * Usage
 *   node scripts/audit-bundle.mjs                      # check every route
 *   node scripts/audit-bundle.mjs --only button,switch  # substring filter on slugs
 *   node scripts/audit-bundle.mjs --update              # rewrite budgets from this build
 *   node scripts/audit-bundle.mjs --json out/bundle.json
 *   node scripts/audit-bundle.mjs --list
 */
import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const ROOT = path.resolve(import.meta.dirname, "..");
const DOCS_DIR = path.join(ROOT, "apps/docs");
const NEXT_BIN = path.join(DOCS_DIR, "node_modules", "next", "dist", "bin", "next");
const CATALOG = path.join(DOCS_DIR, "lib/generated/catalog.json");
const BUDGET_FILE = path.join(ROOT, "scripts/bundle-budget.json");

// ---------------------------------------------------------------------------
// args
// ---------------------------------------------------------------------------
const argv = process.argv.slice(2);
function readFlag(name, fallback = undefined) {
  const at = argv.indexOf(`--${name}`);
  if (at === -1) return fallback;
  const next = argv[at + 1];
  return next && !next.startsWith("--") ? next : true;
}
const only = readFlag("only");
const update = Boolean(readFlag("update", false));
const EXECUTABLE_PATH = String(readFlag("executable-path", process.env.CHROMIUM_PATH ?? ""));
const JSON_OUT = String(readFlag("json", path.join(ROOT, "bundle-report.json")));

// ---------------------------------------------------------------------------
// budget file
// ---------------------------------------------------------------------------
// CLI wins over the file, so a one-off `--default-js 100` is a real negative test.
const CLI_BUDGET = {};
if (readFlag("default-js") !== undefined) CLI_BUDGET.js = Number(readFlag("default-js"));
if (readFlag("default-css") !== undefined) CLI_BUDGET.css = Number(readFlag("default-css"));
let budgetFile;
if (existsSync(BUDGET_FILE)) {
  budgetFile = JSON.parse(readFileSync(BUDGET_FILE, "utf8"));
} else if (!update) {
  console.error(`audit-bundle: missing ${path.relative(ROOT, BUDGET_FILE)} (create it with --update after a build)`);
  process.exit(1);
} else {
  budgetFile = {};
}
const baseBudget = { js: 120, css: 30, ...(budgetFile.default ?? {}), ...CLI_BUDGET };
const overrides = budgetFile.routes ?? {};

function budgetFor(route) {
  return { ...baseBudget, ...(overrides[route] ?? {}) };
}

// ---------------------------------------------------------------------------
// routes: same catalogue the screenshot sweep walks
// ---------------------------------------------------------------------------
function slugFor(href) {
  return href.replace(/^\//, "").replace(/\/docs$/, "").replace(/[\/?#]+/g, "-").replace(/-+/g, "-");
}

function buildRoutes() {
  if (!existsSync(CATALOG)) {
    throw new Error(`missing ${path.relative(ROOT, CATALOG)} — run \`pnpm --filter docs build:registry-to-public\` first`);
  }
  const catalog = JSON.parse(readFileSync(CATALOG, "utf8"));
  const routes = [{ slug: "landing", path: "/", group: "landing" }];
  for (const section of catalog.sections) {
    for (const item of section.items) {
      const href = item.href;
      if (!href) continue;
      routes.push({ slug: slugFor(href), path: href, group: section.group });
      if (section.group === "blocks" && href.endsWith("/docs")) {
        const shell = href.replace(/\/docs$/, "");
        routes.push({ slug: slugFor(shell), path: shell, group: "blocks-shell" });
      }
    }
  }
  return routes;
}

let allRoutes;
try {
  allRoutes = buildRoutes();
} catch (error) {
  console.error(`audit-bundle: ${error.message}`);
  process.exit(1);
}
const routes = only && only !== true
  ? allRoutes.filter((route) => String(only).split(",").some((needle) => route.slug.includes(needle.trim())))
  : allRoutes;

if (routes.length === 0) {
  console.error(`audit-bundle: --only matched no route (catalogue has ${allRoutes.length})`);
  process.exit(1);
}
if (only === true || String(readFlag("list", false)) === "true") {
  for (const route of routes) console.log(`${route.slug.padEnd(34)} ${route.path}`);
  console.log(`\n${routes.length} routes`);
  process.exit(0);
}

// ---------------------------------------------------------------------------
// production server
// ---------------------------------------------------------------------------
function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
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

const kB = (bytes) => Math.round(bytes / 100) / 10;

// ---------------------------------------------------------------------------
// main
// ---------------------------------------------------------------------------
try {
  await waitReady();
  const launchOptions = EXECUTABLE_PATH
    ? { executablePath: EXECUTABLE_PATH, args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"] }
    : {};
  const browser = await chromium.launch(launchOptions);
  const report = {
    generatedAt: new Date().toISOString(),
    browser: `chromium ${browser.version()}`,
    unit: "kB (gzip, encodedBodySize / 1000)",
    routes: [],
    failures: [],
  };
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: "light" });
    const page = await context.newPage();
    for (const route of routes) {
      if (exited) throw new Error("server exited during the bundle sweep");
      const response = await page.goto(`${base}${route.path}`, { waitUntil: "networkidle", timeout: 60000 });
      if (!response || response.status() !== 200) {
        throw new Error(`GET ${route.path} returned ${response ? response.status() : "no response"}`);
      }
      const measured = await page.evaluate(() => {
        const sum = { js: 0, css: 0, chunks: 0, cssFiles: 0, rawJs: 0, rawCss: 0 };
        for (const entry of performance.getEntriesByType("resource")) {
          const name = entry.name.split("?")[0];
          const size = entry.encodedBodySize || 0;
          if (name.endsWith(".js")) {
            sum.js += size;
            sum.rawJs += entry.decodedBodySize || size;
            sum.chunks += 1;
          } else if (name.endsWith(".css")) {
            sum.css += size;
            sum.rawCss += entry.decodedBodySize || size;
            sum.cssFiles += 1;
          }
        }
        return sum;
      });
      if (measured.chunks === 0) {
        // A zero-chunk page means the measurement never saw the payload, not that
        // the page is free. Never let a broken probe read as a pass.
        throw new Error(`${route.path}: PerformanceResourceTiming reported 0 JS chunks`);
      }
      const budget = budgetFor(route.path);
      const record = {
        route: route.path,
        slug: route.slug,
        group: route.group,
        js: kB(measured.js),
        css: kB(measured.css),
        rawJs: kB(measured.rawJs),
        rawCss: kB(measured.rawCss),
        chunks: measured.chunks,
        budgetJs: budget.js,
        budgetCss: budget.css,
        ok: kB(measured.js) <= budget.js && kB(measured.css) <= budget.css,
      };
      report.routes.push(record);
      if (!record.ok) report.failures.push(record);
      const flag = record.ok ? "ok  " : "OVER";
      console.log(
        `${flag} ${route.path.padEnd(44)} js ${String(record.js).padStart(6)}/${budget.js} kB` +
          `  css ${String(record.css).padStart(5)}/${budget.css} kB  (${record.chunks} chunks)`
      );
    }
    await context.close();
  } finally {
    await browser.close();
  }

  if (update) {
    // One ceiling for every route, rounded up to the next 10 kB. Per-route
    // overrides are preserved: `routes` exists so a genuinely heavier page can be
    // allowed to be heavier, explicitly, instead of raising the ceiling for all.
    const ceil10 = (value) => Math.ceil(value / 10) * 10;
    const next = {
      // Unknown keys (e.g. `notes`) are preserved so --update never erases the
      // history of why a ceiling moved.
      ...Object.fromEntries(Object.entries(budgetFile ?? {}).filter(([key]) => !["$comment", "default", "routes"].includes(key))),
      $comment:
        "Per-route gzip budget in kB (encodedBodySize, i.e. what crosses the wire). " +
        "Written by `node scripts/audit-bundle.mjs --update` from a production build. " +
        "`default` is the ceiling for any route; `routes` holds explicit exceptions. " +
        "Raise a number only together with a note saying what the new bytes buy.",
      default: {
        js: ceil10(Math.max(...report.routes.map((r) => r.js))),
        css: ceil10(Math.max(...report.routes.map((r) => r.css))),
      },
      routes: budgetFile.routes ?? {},
    };
    writeFileSync(BUDGET_FILE, `${JSON.stringify(next, null, 2)}\n`);
    console.log(
      `\nbudget written to ${path.relative(ROOT, BUDGET_FILE)}: default js ${next.default.js} kB, css ${next.default.css} kB`
    );
  }

  const maxJs = report.routes.reduce((a, b) => (b.js > a.js ? b : a), report.routes[0]);
  const maxCss = report.routes.reduce((a, b) => (b.css > a.css ? b : a), report.routes[0]);
  mkdirSync(path.dirname(JSON_OUT), { recursive: true });
  writeFileSync(JSON_OUT, `${JSON.stringify(report, null, 2)}\n`);
  console.log(
    `\n${report.routes.length} routes · worst js ${maxJs.js} kB (${maxJs.route}) · worst css ${maxCss.css} kB (${maxCss.route})`
  );
  console.log(`report: ${path.relative(ROOT, JSON_OUT)}`);
  if (report.failures.length > 0 && !update) {
    console.error(`\naudit-bundle: ${report.failures.length} route(s) over budget`);
    for (const failure of report.failures) {
      console.error(`  ${failure.route}: js ${failure.js}/${failure.budgetJs} kB, css ${failure.css}/${failure.budgetCss} kB`);
    }
    cleanup();
    process.exit(1);
  }
  cleanup();
  process.exit(0);
} catch (error) {
  console.error(`audit-bundle: ${error.message}`);
  cleanup();
  process.exit(1);
}
