#!/usr/bin/env node
/**
 * axe-core gate: every documented route, light + dark, zero violations.
 *
 * Requires a previous `pnpm --filter docs build` and a Chromium for Playwright
 * (`pnpm exec playwright install chromium`). In a network-restricted sandbox
 * point it at a local binary instead (see scripts/screenshots.mjs):
 *
 *   CHROMIUM_PATH=/tmp/chromium LD_LIBRARY_PATH=/tmp/al2023libs/lib:$LD_LIBRARY_PATH \
 *   node scripts/audit-a11y.mjs
 *
 * Usage
 *   node scripts/audit-a11y.mjs                        # every route, light + dark
 *   node scripts/audit-a11y.mjs --only button,switch    # substring filter on slugs
 *   node scripts/audit-a11y.mjs --theme dark            # light | dark | both (default)
 *   node scripts/audit-a11y.mjs --tags wcag2a,wcag2aa   # override the rule set
 *   node scripts/audit-a11y.mjs --json out/a11y.json    # report path
 *   node scripts/audit-a11y.mjs --list                  # print the route catalogue
 *
 * The gate fails on any violation of the selected rules. It has no violation
 * allowlist on purpose: silencing a finding is how an a11y gate turns into
 * decoration. A genuine false positive must be argued in a rule-level comment
 * (see EXCLUDED_RULES) so the reason lives next to the exclusion.
 */
import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, "..");
const DOCS_DIR = path.join(ROOT, "apps/docs");
const NEXT_BIN = path.join(DOCS_DIR, "node_modules", "next", "dist", "bin", "next");
const CATALOG = path.join(DOCS_DIR, "lib/generated/catalog.json");
const AXE_SOURCE = require.resolve("axe-core/axe.min.js");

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
const themeArg = String(readFlag("theme", "both"));
const THEMES = themeArg === "both" ? ["light", "dark"] : [themeArg];
if (!THEMES.every((t) => t === "light" || t === "dark")) {
  console.error(`audit-a11y: --theme must be light|dark|both (got ${themeArg})`);
  process.exit(1);
}
// WCAG 2.0/2.1/2.2 levels A+AA plus axe best-practice (landmark structure,
// heading order). Best-practice is in the set because the docs site is a
// reference implementation: its own markup is part of what it teaches.
const DEFAULT_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
const TAGS = String(readFlag("tags", DEFAULT_TAGS.join(","))).split(",").map((t) => t.trim()).filter(Boolean);
const EXECUTABLE_PATH = String(readFlag("executable-path", process.env.CHROMIUM_PATH ?? ""));
const JSON_OUT = String(readFlag("json", path.join(ROOT, "a11y-report.json")));

// Rule-level exclusions only, each with the reason it is not a real finding.
const EXCLUDED_RULES = {
  // axe cannot see the resolved colour when a translucent surface sits over a
  // gradient/image background; the affected nodes are checked by hand in
  // contrast-check.ts (opaque pairs) and by the visual sweep.
  // (empty today — adding an entry here needs the same justification)
};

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
      // Block doc pages have a full-size shell sibling (`/docs/blocks/x`).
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
  console.error(`audit-a11y: ${error.message}`);
  process.exit(1);
}
const routes = only && only !== true
  ? allRoutes.filter((route) => String(only).split(",").some((needle) => route.slug.includes(needle.trim())))
  : allRoutes;

if (routes.length === 0) {
  console.error(`audit-a11y: --only matched no route (catalogue has ${allRoutes.length})`);
  process.exit(1);
}
if (only === true || String(readFlag("list", false)) === "true") {
  for (const route of routes) console.log(`${route.slug.padEnd(34)} ${route.path}`);
  console.log(`\n${routes.length} routes · ${routes.length * THEMES.length} page loads (${THEMES.join("+")})`);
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
    axeVersion: JSON.parse(readFileSync(require.resolve("axe-core/package.json"), "utf8")).version,
    browser: `chromium ${browser.version()}`,
    tags: TAGS,
    excludedRules: Object.keys(EXCLUDED_RULES),
    pages: [],
    violations: [],
  };
  try {
    for (const theme of THEMES) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: theme });
      // next-themes reads localStorage, not prefers-color-scheme: persist it so a
      // dark-mode contrast rule cannot be skipped by a theme that never applied.
      await context.addInitScript(([key, value]) => {
        try {
          localStorage.setItem(key, value);
        } catch {
          /* storage blocked: colorScheme still applies */
        }
      }, ["theme", theme]);
      const page = await context.newPage();
      for (const route of routes) {
        if (exited) throw new Error("server exited during the axe sweep");
        const response = await page.goto(`${base}${route.path}`, { waitUntil: "networkidle", timeout: 60000 });
        if (!response || response.status() !== 200) {
          throw new Error(`GET ${route.path} returned ${response ? response.status() : "no response"}`);
        }
        const isDark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
        if (isDark !== (theme === "dark")) {
          throw new Error(`${route.path} rendered ${isDark ? "dark" : "light"} while the sweep says ${theme}`);
        }
        // Run axe against the real DOM, in the page context.
        await page.addScriptTag({ path: AXE_SOURCE });
        const result = await page.evaluate(
          async ([tags, excluded]) => {
            const options = {
              runOnly: { type: "tag", values: tags },
              resultTypes: ["violations"],
            };
            if (excluded.length > 0) options.rules = Object.fromEntries(excluded.map((id) => [id, { enabled: false }]));
            const res = await window.axe.run(document, options);
            return res.violations.map((v) => ({
              id: v.id,
              impact: v.impact,
              help: v.help,
              helpUrl: v.helpUrl,
              nodes: v.nodes.map((n) => ({
                target: n.target.join(" "),
                html: (n.html ?? "").slice(0, 240),
                summary: n.failureSummary,
              })),
            }));
          },
          [TAGS, Object.keys(EXCLUDED_RULES)]
        );
        report.pages.push({ route: route.path, slug: route.slug, theme, violations: result.length });
        for (const violation of result) {
          report.violations.push({ route: route.path, theme, ...violation });
        }
        const mark = result.length === 0 ? "ok" : `FAIL ${result.length}`;
        console.log(`${theme.padEnd(5)} ${route.path.padEnd(44)} ${mark}`);
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }

  const loads = report.pages.length;
  const failing = report.pages.filter((p) => p.violations > 0).length;
  const nodes = report.violations.reduce((sum, v) => sum + v.nodes.length, 0);
  mkdirSync(path.dirname(JSON_OUT), { recursive: true });
  writeFileSync(JSON_OUT, `${JSON.stringify(report, null, 2)}\n`);

  console.log(
    `\naxe ${report.axeVersion} · ${loads} page loads · ${failing} with violations · ${nodes} offending nodes`
  );
  if (report.violations.length > 0) {
    const byRule = new Map();
    for (const violation of report.violations) {
      const key = `${violation.id} (${violation.impact})`;
      byRule.set(key, [...(byRule.get(key) ?? []), violation]);
    }
    for (const [rule, list] of byRule) {
      console.log(`\n${rule} — ${list.length} page(s): ${list[0].help}`);
      for (const violation of list.slice(0, 6)) {
        const node = violation.nodes[0];
        console.log(`  ${violation.theme.padEnd(5)} ${violation.route} → ${node.target}${violation.nodes.length > 1 ? ` (+${violation.nodes.length - 1} nodes)` : ""}`);
      }
      if (list.length > 6) console.log(`  … ${list.length - 6} more page(s)`);
    }
    console.log(`\nreport: ${path.relative(ROOT, JSON_OUT)}`);
    console.error(`\naudit-a11y: ${nodes} nodes violate the selected rules`);
    cleanup();
    process.exit(1);
  }
  console.log(`report: ${path.relative(ROOT, JSON_OUT)}`);
  cleanup();
  process.exit(0);
} catch (error) {
  console.error(`audit-a11y: ${error.message}`);
  cleanup();
  process.exit(1);
}
