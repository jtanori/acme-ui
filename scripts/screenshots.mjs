#!/usr/bin/env node
/**
 * Screenshots + focus sweep of the docs site in light and dark themes.
 *
 * Requires a previous `pnpm --filter docs build` and a Chromium for Playwright
 * (`pnpm exec playwright install chromium`). Used by
 * .github/workflows/screenshots.yml (manual workflow_dispatch).
 *
 * In a network-restricted sandbox (no Playwright CDN, no apt) point the script at
 * the npm-distributed Chromium instead — @sparticuz/chromium ships the binary and
 * the NSS/NSPR libraries inside the npm tarball:
 *
 *   CHROMIUM_PATH=/tmp/chromium \
 *   LD_LIBRARY_PATH=/tmp/al2023libs/lib:$LD_LIBRARY_PATH \
 *   node scripts/screenshots.mjs --only button,switch
 *
 * Usage
 *   node scripts/screenshots.mjs                       # every route, light + dark
 *   node scripts/screenshots.mjs --group kitchen-sink   # one named group of routes
 *   node scripts/screenshots.mjs --only button,switch   # substring filter on slugs
 *   node scripts/screenshots.mjs --theme dark           # light | dark | both (default)
 *   node scripts/screenshots.mjs --skip-block-shells    # 8 doc pages only (104 captures)
 *   node scripts/screenshots.mjs --out /tmp/shots       # output dir
 *   node scripts/screenshots.mjs --focus                # WCAG 2.4.7 sweep (no full pages)
 *   node scripts/screenshots.mjs --focus --focus-max 60 --focus-shots
 *   node scripts/screenshots.mjs --list                 # print the route catalogue
 *   node scripts/screenshots.mjs --groups               # print the group catalogue
 *
 * Focus mode walks every keyboard-focusable element of every route with real
 * keyboard-modality focus, then for each one records whether the computed style
 * actually changed (outline / ring / border / background) and whether the ring
 * would be clipped by an ancestor with `overflow: hidden|clip`. It writes
 * `focus-<theme>.json` plus captures for the failures so a verdict can cite an
 * artifact instead of an opinion.
 */
import { execFileSync, spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const ROOT = path.resolve(import.meta.dirname, "..");
const DOCS_DIR = path.join(ROOT, "apps/docs");
const NEXT_BIN = path.join(DOCS_DIR, "node_modules", "next", "dist", "bin", "next");
const CATALOG = path.join(DOCS_DIR, "lib/generated/catalog.json");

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
const groupArg = String(readFlag("group", "all"));
const baseRef = String(readFlag("base", "origin/main"));
const themeArg = String(readFlag("theme", "both"));
const focusMode = Boolean(readFlag("focus", false));
const focusShots = Boolean(readFlag("focus-shots", false));
// 100 covers the longest kitchen-sink page; the cap exists so one pathological
// page cannot stall the sweep, not to sample the catalogue.
const focusMax = Number(readFlag("focus-max", 100));
const listOnly = Boolean(readFlag("list", false));
const skipBlockShells = Boolean(readFlag("skip-block-shells", false));
const OUT_DIR = path.resolve(String(readFlag("out", path.join(ROOT, "artifacts/screenshots"))));
const EXECUTABLE_PATH = String(readFlag("executable-path", process.env.CHROMIUM_PATH ?? ""));

if (!["both", "light", "dark"].includes(themeArg)) {
  console.error(`screenshots: --theme must be light, dark or both (got "${themeArg}")`);
  process.exit(1);
}
const THEMES = themeArg === "both" ? ["light", "dark"] : [themeArg];

if (!existsSync(path.join(DOCS_DIR, ".next", "BUILD_ID"))) {
  console.error("screenshots: missing apps/docs/.next build — run `pnpm --filter docs build` first");
  process.exit(1);
}

// ---------------------------------------------------------------------------
// route catalogue — derived from the generated catalog so a new component or
// block enters the sweep without editing a hand-kept list here.
// ---------------------------------------------------------------------------
const slugFor = (href) => (href === "/" ? "landing" : href.replace(/^\/docs\//, "").replace(/\/+$/, "").replace(/\//g, "-"));

function buildRoutes() {
  const catalog = JSON.parse(readFileSync(CATALOG, "utf8"));
  const routes = [{ slug: "landing", path: "/", group: "landing" }];
  for (const section of catalog.sections) {
    for (const item of section.items) {
      const href = item.href;
      if (!href) continue;
      routes.push({ slug: slugFor(href), path: href, group: section.group });
      // Block doc pages have a standalone shell sibling (`/docs/blocks/x`), the
      // round-trip target of the docs link. It renders the block at full size,
      // which is where overflow/ring clipping shows up.
      if (section.group === "blocks" && href.endsWith("/docs") && !skipBlockShells) {
        const shell = href.replace(/\/docs$/, "");
        routes.push({ slug: slugFor(shell), path: shell, group: "blocks-shell" });
      }
    }
  }
  return routes;
}

const allRoutes = buildRoutes();

// ---------------------------------------------------------------------------
// route groups
//
// `--only` filters by substring, which answers "just the button" but not
// "the four kitchen-sink pages" without knowing the slug vocabulary. Named
// groups give the workflow (and a human running it by hand) a stable menu:
//   all · landing · docs · components · blocks · kitchen-sink · changed
// `changed` is the one that needs git: it maps the diff against a base ref to
// the routes it can affect, and widens to "everything" whenever a file cannot
// be attributed (tokens, themes, the docs chrome…).
// ---------------------------------------------------------------------------
const KITCHEN_SINK_PATHS = allRoutes.filter((r) => r.group === "kitchen-sink").map((r) => r.path);

function gitChangedFiles(base) {
  // Prefer the merge base: a branch that already merged main must not see
  // main's own changes as its own.
  let range = [`${base}...HEAD`];
  try {
    execFileSync("git", ["merge-base", base, "HEAD"], { cwd: ROOT, stdio: "pipe" });
  } catch {
    range = [base, "HEAD"]; // no merge base (shallow clone): tree-to-tree diff
  }
  try {
    const out = execFileSync("git", ["diff", "--name-only", ...range], { cwd: ROOT, encoding: "utf8" });
    return out.split("\n").map((line) => line.trim()).filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * Routes a changed file can affect.
 *   · array → those routes
 *   · []    → the file cannot change any page (repo tooling, its own docs)
 *   · null  → "cannot be attributed" → the caller must fall back to every
 *             route, because a missing capture is worse than an extra one.
 */
function routesForFile(file) {
  const f = file.replace(/^\/+/, "");
  if (f.startsWith("apps/docs/components/docs/kitchen-sink/")) return KITCHEN_SINK_PATHS;
  // A content page is its own route.
  if (f.startsWith("apps/docs/content/docs/")) {
    const page = f.slice("apps/docs/content/docs/".length).replace(/\.mdx?$/, "").replace(/\/index$/, "");
    return [`/docs/${page}`];
  }
  // Repo tooling and its own documentation cannot change a rendered page.
  if (
    f.startsWith("scripts/") ||
    f.startsWith("docs/") ||
    f.startsWith(".github/") ||
    f.startsWith(".changeset/") ||
    f.startsWith("packages/registry/scripts/") ||
    f === "pnpm-lock.yaml" ||
    f === "package.json" ||
    (f.endsWith(".md") && !f.includes("/"))
  ) {
    return [];
  }
  // Tokens, themes, the registry manifest and the docs chrome reach every page.
  if (
    f === "SPEC.md" ||
    f.startsWith("packages/tokens/") ||
    f.startsWith("packages/registry/themes/") ||
    f === "packages/registry/registry.json" ||
    f.startsWith("apps/docs/app/") ||
    f.startsWith("apps/docs/lib/") ||
    f.startsWith("apps/docs/components/")
  ) {
    return null;
  }
  let m;
  if ((m = f.match(/^packages\/registry\/components\/ui\/([a-z0-9-]+)\.tsx$/))) {
    return [`/docs/components/${m[1]}`];
  }
  if ((m = f.match(/^packages\/registry\/contracts\/([a-z0-9-]+)\.md$/))) {
    // A contract is named after its component *or* its block; resolve it
    // against the catalogue so `crud.md` lands on the block page, not on a
    // component page that does not exist.
    const name = m[1];
    const component = `/docs/components/${name}`;
    const block = `/docs/blocks/${name}`;
    if (allRoutes.some((r) => r.path === component)) return [component];
    if (allRoutes.some((r) => r.path === block)) return [block, `${block}/docs`];
    return [];
  }
  if ((m = f.match(/^packages\/registry\/blocks\/([^/]+)\//))) {
    const block = `/docs/blocks/${m[1]}`;
    return [block, `${block}/docs`];
  }
  return null;
}

function changedSelection(base) {
  const files = gitChangedFiles(base);
  if (files.length === 0) {
    return { paths: [], files, global: false, reason: `no changes against ${base}` };
  }
  const paths = new Set();
  const unmapped = [];
  for (const file of files) {
    const mapped = routesForFile(file);
    if (mapped === null) {
      unmapped.push(file);
      continue;
    }
    for (const p of mapped) paths.add(p);
  }
  if (unmapped.length > 0) {
    // A file nobody can attribute to a route may change any of them, so the
    // selection widens to every route instead of silently missing one.
    return { paths: allRoutes.map((r) => r.path), files, global: true, unmapped };
  }
  return { paths: [...paths], files, global: false };
}

// The selection shells out to git, so it is computed once and reused.
let changedCache = null;
function changedSelectionCached(base) {
  if (!changedCache) changedCache = changedSelection(base);
  return changedCache;
}

const GROUPS = {
  all: { label: "every route", match: () => true },
  landing: { label: "the landing page", match: (r) => r.group === "landing" },
  docs: {
    label: "the prose pages (Getting Started, Agents, Foundations & Tokens)",
    match: (r) => r.group === "foundations" || r.group === "agents",
  },
  components: { label: "the component pages", match: (r) => r.group === "components" },
  blocks: {
    label: "the block pages and their standalone shells",
    match: (r) => r.group === "blocks" || r.group === "blocks-shell",
  },
  "kitchen-sink": { label: "the 4 kitchen-sink pages", match: (r) => r.group === "kitchen-sink" },
  changed: {
    label: "the routes the diff against the base ref can affect",
    match: (r) => changedSelectionCached(baseRef).paths.includes(r.path),
  },
};

if (!Object.hasOwn(GROUPS, groupArg)) {
  console.error(
    `screenshots: unknown --group "${groupArg}". Known groups: ${Object.keys(GROUPS).join(", ")}`,
  );
  process.exit(1);
}

if (readFlag("groups", false)) {
  console.log("groups:");
  for (const [name, group] of Object.entries(GROUPS)) {
    const count = allRoutes.filter(group.match).length;
    console.log(`  ${name.padEnd(14)} ${String(count).padStart(3)} routes · ${group.label}`);
  }
  console.log("");
}

let routes = allRoutes.filter(GROUPS[groupArg].match);
if (only && only !== true) {
  routes = routes.filter((route) =>
    String(only).split(",").some((needle) => route.slug.includes(needle.trim())),
  );
}

/** The selection is part of the evidence: a reviewer must be able to tell
 *  *which* routes a run covered without opening the artifact. */
function printSelection() {
  console.log(
    `📸 group "${groupArg}" (${GROUPS[groupArg].label}) · ${routes.length} routes · ${THEMES.join("+")}`,
  );
  if (groupArg !== "changed") return;
  const selection = changedSelectionCached(baseRef);
  if (selection.global) {
    const count = selection.unmapped?.length ?? 0;
    console.log(
      `   ↳ every route: ${count} changed file(s) cannot be attributed to a route ` +
        `(${selection.unmapped?.slice(0, 3).join(", ")}${count > 3 ? ", …" : ""})`,
    );
    return;
  }
  console.log(`   ↳ diff vs ${baseRef}: ${selection.files.length} changed file(s)`);
  for (const file of selection.files.slice(0, 8)) console.log(`     · ${file}`);
  if (selection.files.length > 8) console.log(`     · … ${selection.files.length - 8} more`);
}

if (routes.length === 0) {
  if (groupArg === "changed") {
    // "Nothing to capture" is an answer, not a failure: the diff touched no
    // page (only tooling, or its own docs). Say so and leave a manifest, so
    // the artifact still documents why it is empty.
    const selection = changedSelectionCached(baseRef);
    console.log(
      `📸 group "changed" (${GROUPS[groupArg].label}) · 0 routes · ` +
        `nothing in the diff against ${baseRef} can change a page`,
    );
    for (const file of selection.files.slice(0, 8)) console.log(`   · ${file}`);
    mkdirSync(OUT_DIR, { recursive: true });
    writeFileSync(
      path.join(OUT_DIR, "manifest.json"),
      `${JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          mode: "screenshots",
          group: groupArg,
          baseRef,
          changedFiles: selection.files,
          routes: 0,
          expected: 0,
          captured: 0,
        },
        null,
        2,
      )}\n`,
    );
    process.exit(0);
  }
  console.error(
    `screenshots: group "${groupArg}"${only ? ` + --only "${only}"` : ""} matched no route ` +
      `(catalogue has ${allRoutes.length}).`,
  );
  process.exit(1);
}
if (listOnly) {
  printSelection();
  for (const route of routes) console.log(`${route.slug.padEnd(34)} ${route.path}`);
  console.log(`\n${routes.length} routes · ${routes.length * THEMES.length} captures (${THEMES.join("+")})`);
  process.exit(0);
}

// ---------------------------------------------------------------------------
// docs server
// ---------------------------------------------------------------------------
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

// ---------------------------------------------------------------------------
// focus sweep — this is the WCAG 2.4.7 evidence, not a screenshot gallery.
// ---------------------------------------------------------------------------
// Only elements that really take Tab focus: `tabIndex >= 0` is the browser's own
// answer, so roving-tabindex widgets (a tablist with tabindex=-1 triggers, a
// breadcrumb "page" span) are excluded instead of reported as regressions.
const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button",
  "input:not([type=hidden])",
  "select",
  "textarea",
  "summary",
  "[tabindex]",
  "[role=button]",
  "[role=tab]",
  "[role=switch]",
  "[role=checkbox]",
  "[role=menuitem]",
].join(",");

// NOTE: this must be a real function, not a string. `page.evaluate("<source>")`
// silently returns undefined for arrow-function source, which turns every probe
// into a null result and reports a clean sweep that never measured anything.
function probeFocus(index) {
  const el = document.querySelector('[data-sweep-index="' + index + '"]');
  if (!el) return null;
  const pick = (cs) => ({
    outlineStyle: cs.outlineStyle,
    outlineWidth: cs.outlineWidth,
    outlineOffset: cs.outlineOffset,
    boxShadow: cs.boxShadow,
    borderColor: cs.borderTopColor,
    background: cs.backgroundColor,
  });
  // baseline: read the element while it is NOT focused
  const previous = document.activeElement;
  if (previous && previous !== el) previous.blur();
  el.blur();
  const before = pick(getComputedStyle(el));
  el.focus();
  const cs = getComputedStyle(el);
  const after = pick(cs);
  const changed = Object.keys(before).filter((k) => before[k] !== after[k]);

  // ring extent, used only to flag likely clipping (reported, never asserted).
  // Outline width only counts when outline-style is painted; inset box-shadows
  // (Tailwind `ring-inset`) stay inside the border box and cannot bleed out.
  const px = (v) => Number.parseFloat(v) || 0;
  const splitShadows = (boxShadow) => {
    if (!boxShadow || boxShadow === "none") return [];
    const shadows = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < boxShadow.length; i++) {
      const ch = boxShadow[i];
      if (ch === "(") depth++;
      else if (ch === ")") depth--;
      else if (ch === "," && depth === 0) {
        shadows.push(boxShadow.slice(start, i));
        start = i + 1;
      }
    }
    shadows.push(boxShadow.slice(start));
    return shadows;
  };
  // Only shadows added by focus count: elevation (shadow-sm/lg) is already in
  // the baseline and is not a focus ring. Inset rings stay inside the border box.
  const shadowExtent = (afterBoxShadow, beforeBoxShadow) => {
    const baseline = new Map();
    for (const shadow of splitShadows(beforeBoxShadow)) {
      baseline.set(shadow, (baseline.get(shadow) ?? 0) + 1);
    }
    let extent = 0;
    for (const shadow of splitShadows(afterBoxShadow)) {
      const remaining = baseline.get(shadow) ?? 0;
      if (remaining > 0) {
        baseline.set(shadow, remaining - 1);
        continue;
      }
      if (/\binset\b/.test(shadow)) continue;
      const lengths = (shadow.match(/-?\d+(\.\d+)?px/g) || []).map((n) => Math.abs(Number.parseFloat(n)));
      if (lengths.length >= 4) extent = Math.max(extent, lengths[2] + lengths[3]);
    }
    return extent;
  };
  const outlineChanged =
    before.outlineStyle !== after.outlineStyle ||
    before.outlineWidth !== after.outlineWidth ||
    before.outlineOffset !== after.outlineOffset;
  const outlineExtent =
    !outlineChanged || cs.outlineStyle === "none"
      ? 0
      : px(cs.outlineWidth) + Math.max(0, px(cs.outlineOffset));
  const ring = Math.max(outlineExtent, shadowExtent(cs.boxShadow, before.boxShadow));
  const rect = el.getBoundingClientRect();
  const ringBox = {
    top: rect.top - ring,
    left: rect.left - ring,
    bottom: rect.bottom + ring,
    right: rect.right + ring,
  };
  let clippedBy = null;
  for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
    const ncs = getComputedStyle(node);
    if (!/(hidden|clip|scroll|auto)/.test(ncs.overflowX + ncs.overflowY)) continue;
    const box = node.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) continue;
    const outside =
      ringBox.top < box.top - 0.5 ||
      ringBox.left < box.left - 0.5 ||
      ringBox.bottom > box.bottom + 0.5 ||
      ringBox.right > box.right + 0.5;
    if (outside) {
      clippedBy = {
        slot: node.dataset.slot || null,
        tag: node.tagName.toLowerCase(),
        overflow: ncs.overflowY === "visible" ? ncs.overflowX : ncs.overflowY,
        // geometry, so a verdict can say *where* the ring would be cut
        box: {
          top: Math.round(box.top),
          left: Math.round(box.left),
          bottom: Math.round(box.bottom),
          right: Math.round(box.right),
        },
        bleed: {
          top: Math.round(Math.max(0, box.top - ringBox.top)),
          left: Math.round(Math.max(0, box.left - ringBox.left)),
          bottom: Math.round(Math.max(0, ringBox.bottom - box.bottom)),
          right: Math.round(Math.max(0, ringBox.right - box.right)),
        },
      };
    }
    break;
  }

  const label = (el.getAttribute("aria-label") || el.textContent || el.value || "").replace(/\s+/g, " ").trim().slice(0, 48);
  // Where the element lives decides who owns a regression: the interactive
  // sandbox preview is what this sweep is really about, the docs chrome is
  // shared by all 60 routes, so one bug there would repeat 120 times.
  const region = el.closest("[data-sandbox-theme]")
    ? "preview"
    : el.closest("aside, nav, header, footer")
      ? "chrome"
      : "content";
  return {
    tag: el.tagName.toLowerCase(),
    label,
    slot: el.dataset.slot || null,
    region,
    focusVisible: el.matches(":focus-visible"),
    changed,
    ring: Math.round(ring * 10) / 10,
    clippedBy,
    rect: { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height) },
  };
}

async function prepareFocusables(page, limit) {
  return page.evaluate(
    ([selector, max]) => {
      const nodes = [...document.querySelectorAll(selector)].filter((el) => {
        if (el.closest("[aria-hidden='true']")) return false;
        if (el.disabled) return false;
        if (el.tabIndex < 0) return false;
        if (el.getAttribute("aria-disabled") === "true") return false;
        const rect = el.getBoundingClientRect();
        if (rect.width < 4 || rect.height < 4) return false;
        if (getComputedStyle(el).visibility === "hidden") return false;
        return true;
      });
      nodes.forEach((el, i) => el.setAttribute("data-sweep-index", String(i)));
      return Math.min(nodes.length, max);
    },
    [FOCUSABLE_SELECTOR, limit],
  );
}

async function sweepFocus(page, route, theme, browserLabel) {
  // One real Tab press puts the browser in keyboard modality, so :focus-visible
  // applies to the programmatic focus() calls that follow. Without it every
  // element would look unstyled and the sweep would report false regressions.
  await page.keyboard.press("Tab");
  const count = await prepareFocusables(page, focusMax);
  const results = [];
  for (let i = 0; i < count; i += 1) {
    // Re-arm keyboard modality: focusing a link can navigate or scroll.
    const probe = await page.evaluate(probeFocus, i);
    if (!probe) continue;
    // WCAG 2.4.7 is about *keyboard* focus: only an element the browser considers
    // :focus-visible can be a failure. A roving-tabindex container (Radix tablist)
    // accepts programmatic focus but is never Tab-reachable and reads
    // focus-visible=false — counting that as a regression would be a false positive.
    const failed = probe.focusVisible && probe.changed.length === 0;
    const inconclusive = !probe.focusVisible && probe.changed.length === 0;
    // Clip-risk items get a capture too: a verdict about a cut ring needs a
    // picture, not a number in a JSON file.
    const record = { route: route.path, slug: route.slug, theme, index: i, ...probe, failed, inconclusive };
    if ((failed || probe.clippedBy) && focusShots) {
      const file = path.join(OUT_DIR, "focus", `${route.slug}-${theme}-${String(i).padStart(2, "0")}.png`);
      mkdirSync(path.dirname(file), { recursive: true });
      const clip = {
        x: Math.max(0, probe.rect.x - 12),
        y: Math.max(0, probe.rect.y - 12),
        width: probe.rect.width + 24,
        height: probe.rect.height + 24,
      };
      await page.screenshot({ path: file, clip }).catch(() => {});
      record.screenshot = path.relative(OUT_DIR, file);
    }
    results.push(record);
  }
  await page.evaluate(() => document.querySelectorAll("[data-sweep-index]").forEach((el) => el.removeAttribute("data-sweep-index")));
  if (count > 0 && results.length === 0) {
    // A silent probe failure must never read as "everything is fine".
    throw new Error(`focus sweep measured 0 of ${count} focusables on ${route.path} (${theme})`);
  }
  return { browser: browserLabel, route: route.path, theme, focusables: count, results };
}

// ---------------------------------------------------------------------------
// main
// ---------------------------------------------------------------------------
try {
  await waitReady();
  mkdirSync(OUT_DIR, { recursive: true });
  printSelection();
  const launchOptions = EXECUTABLE_PATH
    ? { executablePath: EXECUTABLE_PATH, args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"] }
    : {};
  const browser = await chromium.launch(launchOptions);
  const browserLabel = `chromium ${browser.version()}`;
  const focusReport = [];
  let captured = 0;
  try {
    for (const theme of THEMES) {
      const context = await browser.newContext({
        viewport: { width: 1280, height: 900 },
        colorScheme: theme,
      });
      // `colorScheme` only sets prefers-color-scheme; persist the theme the way
      // next-themes reads it, so the class on <html> can never disagree with the
      // screenshot filename.
      await context.addInitScript(([key, value]) => {
        try {
          localStorage.setItem(key, value);
        } catch {
          /* storage blocked: colorScheme still applies */
        }
      }, ["theme", theme]);
      const page = await context.newPage();
      for (const route of routes) {
        if (exited) throw new Error("server exited during screenshots");
        const response = await page.goto(`${base}${route.path}`, { waitUntil: "networkidle", timeout: 60000 });
        if (!response || response.status() !== 200) {
          throw new Error(`GET ${route.path} returned ${response ? response.status() : "no response"}`);
        }
        await page.waitForTimeout(300);
        const isDark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
        if (isDark !== (theme === "dark")) {
          throw new Error(`${route.path} rendered ${isDark ? "dark" : "light"} while the sweep says ${theme}`);
        }
        if (focusMode) {
          await page.addStyleTag({
            content: "*, *::before, *::after { transition: none !important; animation: none !important; }",
          });
          const report = await sweepFocus(page, route, theme, browserLabel);
          focusReport.push(report);
          const failed = report.results.filter((r) => r.failed).length;
          const inconclusive = report.results.filter((r) => r.inconclusive).length;
          const clipped = report.results.filter((r) => r.clippedBy).length;
          console.log(
            `  ⌨  ${route.slug}-${theme}: ${report.focusables} focusables, ${failed} without indicator` +
              `${inconclusive ? `, ${inconclusive} not keyboard-focus-visible` : ""}, ${clipped} clip-risk`,
          );
        } else {
          const file = path.join(OUT_DIR, `${route.slug}-${theme}.png`);
          await page.screenshot({ path: file, fullPage: true });
          captured += 1;
          console.log(`  ✓ ${path.relative(ROOT, file)}`);
        }
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    browser: browserLabel,
    executablePath: EXECUTABLE_PATH || "playwright-bundled",
    themes: THEMES,
    mode: focusMode ? "focus" : "screenshots",
    group: groupArg,
    groupLabel: GROUPS[groupArg].label,
    baseRef: groupArg === "changed" ? baseRef : undefined,
    changedFiles: groupArg === "changed" ? changedSelectionCached(baseRef).files : undefined,
    routes: routes.length,
    expected: routes.length * THEMES.length,
    captured,
  };
  writeFileSync(path.join(OUT_DIR, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);

  if (focusMode) {
    for (const theme of THEMES) {
      const perTheme = focusReport.filter((r) => r.theme === theme);
      const file = path.join(OUT_DIR, `focus-${theme}.json`);
      writeFileSync(file, `${JSON.stringify(perTheme, null, 2)}\n`);
    }
    const total = focusReport.reduce((sum, r) => sum + r.results.length, 0);
    const failed = focusReport.reduce((sum, r) => sum + r.results.filter((x) => x.failed).length, 0);
    const clipped = focusReport.reduce((sum, r) => sum + r.results.filter((x) => x.clippedBy).length, 0);
    console.log(
      `\nfocus sweep: ${routes.length * THEMES.length} page loads · ${total} focusables · ` +
        `${failed} without a visible indicator · ${clipped} with a ring that a scroll container would clip`,
    );
    console.log(`report → ${path.relative(ROOT, path.join(OUT_DIR, `focus-${THEMES[0]}.json`))}`);
    if (failed > 0) process.exitCode = 1;
  } else {
    if (captured !== routes.length * THEMES.length) {
      throw new Error(`captured ${captured} screenshots, expected ${routes.length * THEMES.length}`);
    }
    console.log(`screenshots OK — ${captured} files (${routes.length} routes × ${THEMES.length} themes)`);
  }
} catch (err) {
  console.error(`screenshots failed: ${err.message}`);
  process.exitCode = 1;
} finally {
  cleanup();
}
