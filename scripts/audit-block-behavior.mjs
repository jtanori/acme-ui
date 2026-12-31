#!/usr/bin/env node
/**
 * Interaction gate for block demos that axe cannot catch: dead controls,
 * consumer-owned notifications/account actions, footer newsletter states, and
 * consumer-provided brand targets.
 *
 * Requires a previous `pnpm --filter docs build` and a Chromium for Playwright
 * (same provisioning as scripts/audit-a11y.mjs).
 *
 * Usage
 *   node scripts/audit-block-behavior.mjs
 *   node scripts/audit-block-behavior.mjs --only header,footer
 *   node scripts/audit-block-behavior.mjs --json block-behavior-report.json
 */
import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const ROOT = path.resolve(import.meta.dirname, "..");
const DOCS_DIR = path.join(ROOT, "apps/docs");
const NEXT_BIN = path.join(DOCS_DIR, "node_modules", "next", "dist", "bin", "next");

const argv = process.argv.slice(2);
function readFlag(name, fallback = undefined) {
  const at = argv.indexOf(`--${name}`);
  if (at === -1) return fallback;
  const next = argv[at + 1];
  return next && !next.startsWith("--") ? next : true;
}
const only = readFlag("only");
const JSON_OUT = String(readFlag("json", path.join(ROOT, "block-behavior-report.json")));
const EXECUTABLE_PATH = String(readFlag("executable-path", process.env.CHROMIUM_PATH ?? ""));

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

if (!existsSync(NEXT_BIN)) {
  console.error("audit-block-behavior: docs build missing — run `pnpm --filter docs build` first");
  process.exit(1);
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
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`server not ready in time\n${logs.split("\n").slice(-10).join("\n")}`);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const checks = [];
function check(name, fn) {
  checks.push({ name, fn });
}

check("header: consumer actions are wired and observable", async (page) => {
  await page.goto(`${base}/docs/blocks/header/embed`, { waitUntil: "networkidle", timeout: 60000 });
  const header = page.locator('header[data-slot="app-header"]');
  await header.waitFor({ state: "visible" });

  await header.locator("button").filter({ hasText: "Buscar" }).first().click();
  assert(
    (await page.locator("[data-header-action]").innerText()).includes("Abrir búsqueda"),
    "search button did not update the observable demo action"
  );

  await header.getByRole("button", { name: "Notificaciones (2)" }).click();
  await page.getByRole("menuitem", { name: "Factura #0042 emitida" }).click();
  assert(
    (await page.locator("[data-header-action]").innerText()).includes("Abrir factura #0042"),
    "consumer notification item did not run its action"
  );

  await header.getByRole("button", { name: "Cuenta de Ana Ruiz" }).click();
  await page.getByRole("menuitem", { name: "Perfil" }).click();
  assert(
    (await page.locator("[data-header-action]").innerText()).includes("Abrir perfil"),
    "consumer account menu item did not run its action"
  );
});

check("header: no dead controls when handlers are absent", async (page) => {
  await page.goto(`${base}/docs/blocks/header/embed`, { waitUntil: "networkidle", timeout: 60000 });
  const header = page.locator('header[data-slot="app-header"]');
  await header.waitFor({ state: "visible" });

  await page.getByRole("button", { name: "Quitar acciones" }).click();
  assert((await header.locator("button").count()) === 0, "header still renders buttons without handlers");
  assert(
    (await header.getByRole("img", { name: "Cuenta de Ana Ruiz" }).count()) === 1,
    "static account indicator missing when no menu items exist"
  );
  assert(
    (await page.getByText("Factura #0042 emitida").count()) === 0,
    "consumer notification content leaked when notifications are absent"
  );
});

check("footer: newsletter states and no fake success without handler", async (page) => {
  await page.goto(`${base}/docs/blocks/footer/embed`, { waitUntil: "networkidle", timeout: 60000 });
  const footer = page.locator('footer[data-slot="footer"]');
  await footer.waitFor({ state: "visible" });
  const input = footer.locator("#footer-newsletter");
  await input.fill("demo@example.com");

  await page.getByRole("button", { name: "Simular error" }).click();
  await footer.getByRole("button", { name: "Suscribirme" }).click();
  await footer.getByRole("alert").waitFor({ state: "visible" });
  assert(
    (await footer.getByRole("alert").innerText()).includes("No se pudo completar la suscripción"),
    "footer error state did not render the configured error message"
  );
  assert((await input.inputValue()) === "demo@example.com", "footer cleared the email after an error");

  await page.getByRole("button", { name: "Simular éxito" }).click();
  await footer.getByRole("button", { name: "Suscribirme" }).click();
  await footer.getByRole("status").filter({ hasText: "Listo: revisa tu correo" }).waitFor({ state: "visible" });
  assert((await input.inputValue()) === "", "footer did not clear the email after success");

  await page.getByRole("button", { name: "Ocultar boletín" }).click();
  assert((await footer.locator("form").count()) === 0, "footer still renders the newsletter form without onSubscribe");
  assert(
    (await footer.getByText("Listo: revisa tu correo para confirmar.").count()) === 0,
    "footer shows a success message without a subscription handler"
  );
});

check("navbar: brand target is consumer-provided", async (page) => {
  await page.goto(`${base}/docs/blocks/navbar/embed`, { waitUntil: "networkidle", timeout: 60000 });
  const header = page.locator('header[data-slot="navbar"]');
  await header.waitFor({ state: "visible" });
  assert(
    (await header.locator('a[href="#inicio"]').count()) === 1,
    "navbar brand did not use the consumer-provided brandHref"
  );
});

check("shell: active route is consumer-provided and links are router-neutral", async (page) => {
  await page.goto(`${base}/docs/blocks/shell/embed`, { waitUntil: "networkidle", timeout: 60000 });
  const active = page.locator('[data-slot="sidebar-menu-button"][data-active="true"]').first();
  await active.waitFor({ state: "visible" });
  assert((await active.innerText()).includes("Panel"), "shell active nav item did not follow activePath");
  assert((await active.getAttribute("href")) === "/dashboard", "shell nav link did not use the consumer link target");
  const shellAction = page.locator("[data-shell-action]");
  await page.getByRole("link", { name: "Usuarios" }).click();
  assert((await shellAction.innerText()).includes("Navegar a /users"), "shell link adapter did not run consumer navigation");
  await page.getByRole("button", { name: /Buscar/ }).click();
  assert((await shellAction.innerText()).includes("Abrir búsqueda"), "shell search affordance is not wired");
  await page.getByRole("button", { name: "Cuenta de Ana Ruiz" }).click();
  await page.getByRole("menuitem", { name: "Ajustes" }).click();
  assert((await shellAction.innerText()).includes("Abrir ajustes"), "shell user menu action is not wired");
});

check("crud: pure block renders and docs URL adapter still filters", async (page) => {
  await page.goto(`${base}/docs/blocks/crud/embed`, { waitUntil: "networkidle", timeout: 60000 });
  await page.getByText("Lucía Fernández").waitFor({ state: "visible" });
  const search = page.getByPlaceholder(/Buscar/i).first();
  await search.fill("Marco");
  await page.waitForFunction(() => window.location.search.includes("q=Marco"));
  await page.getByText("Marco Ruiz").waitFor({ state: "visible" });
  assert((await page.getByText("Lucía Fernández").count()) === 0, "crud docs URL adapter did not filter rows");
});

check("settings-layout: dirty/save/discard are consumer-controlled", async (page) => {
  await page.goto(`${base}/docs/components/settings-layout`, { waitUntil: "networkidle", timeout: 60000 });
  const input = page.getByLabel("Nombre del workspace");
  const savebar = page.locator('[data-slot="settings-layout-savebar"]');
  await input.waitFor({ state: "visible" });
  await input.fill("Acme Renamed");
  await savebar.waitFor({ state: "visible" });

  await page.getByRole("button", { name: "Descartar" }).click();
  assert((await input.inputValue()) === "Acme Studio", "discard did not restore the saved value");

  await input.fill("Acme Renamed");
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await savebar.waitFor({ state: "hidden" });
  assert((await input.inputValue()) === "Acme Renamed", "save did not persist the new value");
});

check("public-pages: contact and unsubscribe states are consumer-driven", async (page) => {
  await page.goto(`${base}/docs/blocks/public-pages/embed`, { waitUntil: "networkidle", timeout: 60000 });
  await page.getByRole("heading", { name: "Términos del servicio" }).waitFor({ state: "visible" });

  await page.getByRole("button", { name: "Contacto" }).click();
  await page.getByLabel("Nombre").fill("Ada Lovelace");
  await page.getByLabel("Correo electrónico").fill("ada@example.com");
  await page.getByLabel("Mensaje").fill("Consulta de ejemplo");
  await page.getByRole("button", { name: "Enviar mensaje" }).click();
  await page.getByRole("status").filter({ hasText: "Mensaje enviado" }).waitFor({ state: "visible" });

  await page.getByRole("button", { name: "Baja" }).click();
  await page.getByLabel("Correo electrónico").fill("ada@example.com");
  await page.getByRole("button", { name: "Solicitar baja" }).click();
  await page.getByRole("button", { name: "Confirmar baja" }).waitFor({ state: "visible" });
  await page.getByRole("button", { name: "Confirmar baja" }).click();
  await page
    .getByRole("status")
    .filter({ hasText: "Tu baja se procesó correctamente." })
    .waitFor({ state: "visible" });
});

check("public-pages: layout labels and meta prefixes are configurable", async (page) => {
  await page.goto(`${base}/docs/blocks/public-pages/embed`, { waitUntil: "networkidle", timeout: 60000 });
  await page.getByRole("heading", { name: "Términos del servicio" }).waitFor({ state: "visible" });
  await page.getByRole("navigation", { name: "Páginas públicas" }).waitFor({ state: "visible" });
  await page
    .getByText("Actualizado: 2026-12-27 · Vigente: 2027-01-01 · Versión: 1.0")
    .waitFor({ state: "visible" });

  await page.getByRole("button", { name: "Ver labels EN" }).click();
  await page.getByRole("navigation", { name: "Public pages" }).waitFor({ state: "visible" });
  await page
    .getByText("Updated: 2026-12-27 · Effective: 2027-01-01 · Version: 1.0")
    .waitFor({ state: "visible" });
  await page.getByRole("button", { name: "Terms" }).waitFor({ state: "visible" });

  await page.getByRole("button", { name: "Ver labels ES" }).click();
  await page.getByRole("navigation", { name: "Páginas públicas" }).waitFor({ state: "visible" });
  await page
    .getByText("Actualizado: 2026-12-27 · Vigente: 2027-01-01 · Versión: 1.0")
    .waitFor({ state: "visible" });
});

check("badge: soft pill radius is intentional and className overrides it", async (page) => {
  await page.goto(`${base}/docs/components/badge`, { waitUntil: "networkidle", timeout: 60000 });
  const badge = page.locator('[data-slot="badge"]').filter({ hasText: "Etiqueta" }).first();
  await badge.waitFor({ state: "visible" });

  await page.getByRole("combobox", { name: "Variante" }).click();
  await page.getByRole("option", { name: "successSoft", exact: true }).click();
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('[data-slot="badge"]')).some(
      (el) => el.textContent?.includes("Etiqueta") && el.className.includes("rounded-full")
    )
  );
  let classes = await badge.getAttribute("class");
  assert(classes?.includes("rounded-full"), "soft variant should default to pill radius");

  await page.getByRole("combobox", { name: "Radio" }).click();
  await page.getByRole("option", { name: "rounded-md (override)", exact: true }).click();
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('[data-slot="badge"]')).some(
      (el) =>
        el.textContent?.includes("Etiqueta") &&
        el.className.includes("rounded-md") &&
        !el.className.includes("rounded-full")
    )
  );
  classes = await badge.getAttribute("class");
  assert(
    classes?.includes("rounded-md") && !classes?.includes("rounded-full"),
    "className rounded-md did not override the soft pill radius"
  );
});

check("landing: inline agent prompt generator edits placeholders and copies prompt", async (page) => {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(`${base}/`, { waitUntil: "networkidle", timeout: 60000 });
  const generator = page.locator('[data-slot="agent-prompt-generator"]');
  await generator.waitFor({ state: "visible" });
  const surface = generator.locator("[data-agent-prompt-surface]");
  await surface.waitFor({ state: "visible" });
  assert((await page.getByText("Registry en vivo").count()) === 0, "Registry en vivo card should be removed");
  assert((await generator.getByText("Agentes").count()) === 0, "generator should not render Agentes badge");
  assert((await generator.getByText("prompt listo para copiar").count()) === 0, "generator should not render ornament text");
  assert((await generator.getByText("Vista previa").count()) === 0, "generator should not render preview label");

  const pageInput = generator.getByRole("textbox", { name: "Nombre de página o feature" });
  assert(
    (await pageInput.getAttribute("placeholder")) === "[NOMBRE DE LA PÁGINA]",
    "page name inline input should use the placeholder token"
  );
  await pageInput.focus();
  await pageInput.fill("Panel de facturas");

  await generator.getByRole("combobox", { name: "Escenario" }).click();
  await page.getByRole("option", { name: "CRUD / admin con data table" }).click();
  const notes = generator.getByRole("textbox", { name: "Notas adicionales (opcional)" });
  assert((await notes.getAttribute("placeholder")) === "[NOTAS OPCIONALES]", "notes inline input placeholder");
  await notes.fill("incluye filtros y exportación");

  await page.waitForFunction(() => {
    const el = document.querySelector("[data-agent-prompt-surface]");
    if (!el) return false;
    const pageField = el.querySelector("[data-inline-page-name]");
    const notesField = el.querySelector("[data-inline-notes]");
    return (
      pageField?.value === "Panel de facturas" &&
      notesField?.value === "incluye filtros y exportación" &&
      el.textContent?.includes("CRUD / admin con data table")
    );
  });

  await generator.getByRole("button", { name: "Copiar" }).click();
  await generator.getByRole("status").filter({ hasText: "Prompt copiado" }).waitFor({ state: "visible" });
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  assert(
    clip.includes("# Escenario") &&
      clip.includes("CRUD / admin con data table") &&
      clip.includes("Panel de facturas") &&
      clip.includes("incluye filtros y exportación"),
    "copied prompt missing inline values"
  );
});

check("i18n messages: navigation/input components default ES and override EN", async (page) => {
  await page.goto(`${base}/docs/guides/i18n`, { waitUntil: "networkidle", timeout: 60000 });
  const demo = page.locator("[data-i18n-demo]");
  await demo.waitFor({ state: "visible" });

  const breadcrumb = demo.locator("[data-i18n-breadcrumb] nav");
  assert((await breadcrumb.getAttribute("aria-label")) === "breadcrumb", "breadcrumb default ES");
  const combobox = demo.getByRole("combobox", { name: "Mercados i18n" });
  assert((await combobox.getAttribute("placeholder")) === "Seleccionar…", "combobox default placeholder ES");
  await demo.getByRole("button", { name: "Quitar México" }).waitFor({ state: "visible" });
  const commandList = demo.locator('[data-i18n-command] [data-slot="command-list"]');
  assert((await commandList.getAttribute("aria-label")) === "Sugerencias", "command default ES");
  const sidebarTrigger = demo.getByRole("button", { name: "Alternar sidebar" });
  assert((await sidebarTrigger.getAttribute("title")) === "Alternar sidebar (⌘B / Ctrl+B)", "sidebar title default ES");
  const settingsNav = demo.locator("[data-i18n-settings] nav").first();
  assert((await settingsNav.getAttribute("aria-label")) === "Secciones", "settings-layout default ES");

  await demo.getByRole("button", { name: "Ver copy EN" }).click();
  assert((await breadcrumb.getAttribute("aria-label")) === "Breadcrumb", "breadcrumb override EN");
  assert((await combobox.getAttribute("placeholder")) === "Select…", "combobox override placeholder EN");
  await demo.getByRole("button", { name: "Remove México" }).waitFor({ state: "visible" });
  assert((await commandList.getAttribute("aria-label")) === "Suggestions", "command override EN");
  const sidebarEn = demo.getByRole("button", { name: "Toggle sidebar" });
  assert((await sidebarEn.getAttribute("title")) === "Toggle sidebar (⌘B / Ctrl+B)", "sidebar title override EN");
  assert((await settingsNav.getAttribute("aria-label")) === "Sections", "settings-layout override EN");

  await demo.getByRole("button", { name: "Ver copy ES" }).click();
  assert((await breadcrumb.getAttribute("aria-label")) === "breadcrumb", "breadcrumb restored ES");
});

check("i18n block messages: chrome blocks default ES and override EN", async (page) => {
  await page.goto(`${base}/docs/guides/i18n`, { waitUntil: "networkidle", timeout: 60000 });
  const demo = page.locator("[data-i18n-block-demo]");
  await demo.waitFor({ state: "visible" });

  const authTitle = demo.locator('[data-i18n-auth] [data-slot="card-title"]');
  await authTitle.filter({ hasText: "Inicia sesión" }).waitFor({ state: "visible" });
  await demo.locator('[data-i18n-header] [aria-label="Cuenta de Ada"]').waitFor({ state: "visible" });
  assert(
    (await demo.locator('[data-i18n-header] button[aria-label="Abrir navegación"]').count()) === 1,
    "header open navigation default ES"
  );
  assert(
    (await demo.locator('[data-i18n-navbar] nav[aria-label="Navegación del sitio"]').count()) === 1 &&
      (await demo.locator('[data-i18n-navbar] button[aria-label="Abrir menú"]').count()) === 1,
    "navbar default ES"
  );
  await demo.locator("[data-i18n-footer]").getByText("Recibe las novedades").waitFor({ state: "visible" });
  await demo.locator("[data-i18n-footer]").getByRole("button", { name: "Suscribirme" }).waitFor({ state: "visible" });
  await demo.locator("[data-i18n-footer]").getByText("Un correo al mes. Sin ruido.").waitFor({ state: "visible" });
  assert(
    (await demo.locator('[data-i18n-footer] input[placeholder="tu@empresa.com"]').count()) === 1,
    "footer placeholder default ES"
  );
  await demo.locator('[data-i18n-shell] [aria-label="Alternar sidebar"]').first().waitFor({ state: "visible" });
  await demo.locator("[data-i18n-shell]").getByText("Buscar…").waitFor({ state: "visible" });
  assert(
    (await demo.locator('[data-i18n-shell] [aria-label="Cuenta de Ada"]').count()) === 1,
    "shell account label default ES"
  );

  await demo.getByRole("button", { name: "Ver copy EN bloques" }).click();
  await authTitle.filter({ hasText: "Sign in" }).waitFor({ state: "visible" });
  await demo.locator('[data-i18n-header] [aria-label="Account of Ada"]').waitFor({ state: "visible" });
  assert(
    (await demo.locator('[data-i18n-header] button[aria-label="Open navigation"]').count()) === 1,
    "header open navigation override EN"
  );
  assert(
    (await demo.locator('[data-i18n-navbar] nav[aria-label="Site navigation"]').count()) === 1 &&
      (await demo.locator('[data-i18n-navbar] button[aria-label="Open menu"]').count()) === 1,
    "navbar override EN"
  );
  await demo.locator("[data-i18n-footer]").getByText("Get updates").waitFor({ state: "visible" });
  await demo.locator("[data-i18n-footer]").getByRole("button", { name: "Subscribe" }).waitFor({ state: "visible" });
  await demo.locator("[data-i18n-footer]").getByText("One email a month. No noise.").waitFor({ state: "visible" });
  assert(
    (await demo.locator('[data-i18n-footer] input[placeholder="you@company.com"]').count()) === 1,
    "footer placeholder override EN"
  );
  await demo.locator('[data-i18n-shell] [aria-label="Toggle sidebar"]').first().waitFor({ state: "visible" });
  await demo.locator("[data-i18n-shell]").getByText("Search…").waitFor({ state: "visible" });
  assert(
    (await demo.locator('[data-i18n-shell] [aria-label="Account of Ada"]').count()) === 1,
    "shell account label override EN"
  );

  await demo.getByRole("button", { name: "Ver copy ES bloques" }).click();
  await authTitle.filter({ hasText: "Inicia sesión" }).waitFor({ state: "visible" });
});

check("i18n data blocks: public-pages, master-detail and dashboard default ES and override EN", async (page) => {
  await page.goto(`${base}/docs/guides/i18n`, { waitUntil: "networkidle", timeout: 60000 });
  const demo = page.locator("[data-i18n-block-demo]");
  await demo.waitFor({ state: "visible" });

  const publicPages = demo.locator("[data-i18n-public-pages]");
  assert((await publicPages.locator('nav[aria-label="Páginas públicas"]').count()) === 1, "public-pages nav default ES");
  await publicPages.getByText("Actualizado: 2026-12-27").first().waitFor({ state: "visible" });
  await publicPages.getByLabel("Nombre").waitFor({ state: "visible" });
  await publicPages.getByRole("button", { name: "Enviar mensaje" }).waitFor({ state: "visible" });
  await publicPages.getByText("Confirma que quieres dejar de recibir estos correos.").waitFor({ state: "visible" });
  await publicPages.getByRole("button", { name: "Confirmar baja" }).waitFor({ state: "visible" });

  const masterDetail = demo.locator("[data-i18n-master-detail]");
  const mdSearch = masterDetail.getByRole("textbox", { name: "Buscar elementos" });
  assert((await mdSearch.getAttribute("placeholder")) === "Buscar…", "master-detail placeholder default ES");
  await masterDetail.getByText("Selecciona un elemento").waitFor({ state: "visible" });

  await demo.getByRole("button", { name: "Probar dashboard" }).click();
  const dashboard = demo.locator("[data-i18n-dashboard]");
  await dashboard.getByText("Resumen de actividad del equipo.").waitFor({ state: "visible" });
  await dashboard.getByText("Actividad reciente").waitFor({ state: "visible" });
  await dashboard.getByText("Ingresos mensuales").waitFor({ state: "visible" });

  await demo.getByRole("button", { name: "Ver copy EN bloques" }).click();
  assert((await publicPages.locator('nav[aria-label="Public pages"]').count()) === 1, "public-pages nav override EN");
  await publicPages.getByText("Updated: 2026-12-27").first().waitFor({ state: "visible" });
  await publicPages.getByLabel("Name").waitFor({ state: "visible" });
  await publicPages.getByRole("button", { name: "Send message" }).waitFor({ state: "visible" });
  await publicPages.getByText("Confirm you want to stop receiving these emails.").waitFor({ state: "visible" });
  await publicPages.getByRole("button", { name: "Confirm removal" }).waitFor({ state: "visible" });

  const mdSearchEn = masterDetail.getByRole("textbox", { name: "Search items" });
  assert((await mdSearchEn.getAttribute("placeholder")) === "Search…", "master-detail placeholder override EN");
  await masterDetail.getByText("Select an item").waitFor({ state: "visible" });

  await dashboard.getByText("Team activity summary.").waitFor({ state: "visible" });
  await dashboard.getByText("Recent activity").waitFor({ state: "visible" });
  await dashboard.getByText("Monthly revenue").waitFor({ state: "visible" });

  await demo.getByRole("button", { name: "Ver copy ES bloques" }).click();
  assert((await publicPages.locator('nav[aria-label="Páginas públicas"]').count()) === 1, "public-pages nav restored ES");
});

check("i18n data blocks B: crud, settings and empty-first default ES and override EN", async (page) => {
  await page.goto(`${base}/docs/guides/i18n`, { waitUntil: "networkidle", timeout: 60000 });
  const demo = page.locator("[data-i18n-block-demo]");
  await demo.waitFor({ state: "visible" });
  await demo.getByRole("button", { name: "Probar data blocks" }).click();

  const crud = demo.locator("[data-i18n-crud]");
  await crud.getByText("Usuarios").first().waitFor({ state: "visible" });
  await crud.getByLabel("Buscar usuarios").waitFor({ state: "visible" });
  await crud.getByRole("button", { name: /Invitar usuario/ }).first().waitFor({ state: "visible" });
  await crud.getByRole("button", { name: "Acciones para Ada Lovelace" }).waitFor({ state: "visible" });

  const settings = demo.locator("[data-i18n-settings-block]");
  await settings.getByText("Configuración").first().waitFor({ state: "visible" });
  await settings.getByLabel("Nombre").first().waitFor({ state: "visible" });
  await settings.getByRole("button", { name: "Cambiar avatar" }).waitFor({ state: "visible" });

  const empty = demo.locator("[data-i18n-empty-first]");
  await empty.getByText("Proyectos").first().waitFor({ state: "visible" });
  await empty.getByText("Nuevo proyecto").first().waitFor({ state: "visible" });
  await empty.getByText("Ver documentación").waitFor({ state: "visible" });

  await demo.getByRole("button", { name: "Ver copy EN bloques" }).click();
  await crud.getByText("Users").first().waitFor({ state: "visible" });
  await crud.getByLabel("Search users").waitFor({ state: "visible" });
  await crud.getByRole("button", { name: "Invite user" }).first().waitFor({ state: "visible" });
  await crud.getByRole("button", { name: "Actions for Ada Lovelace" }).waitFor({ state: "visible" });

  await settings.getByText("Settings").first().waitFor({ state: "visible" });
  await settings.getByLabel("Name").first().waitFor({ state: "visible" });
  await settings.getByRole("button", { name: "Change avatar" }).waitFor({ state: "visible" });

  await empty.getByText("Projects").first().waitFor({ state: "visible" });
  await empty.getByText("New project").first().waitFor({ state: "visible" });
  await empty.getByText("View documentation").waitFor({ state: "visible" });

  await demo.getByRole("button", { name: "Ver copy ES bloques" }).click();
  await crud.getByText("Usuarios").first().waitFor({ state: "visible" });
});

check("combobox: keyboard, filtering, selection and async states work", async (page) => {
  await page.goto(`${base}/docs/components/combobox`, { waitUntil: "networkidle", timeout: 60000 });
  const combobox = page.getByRole("combobox", { name: "País" });
  const value = page.locator("[data-combobox-value]");
  const search = page.locator("[data-combobox-search]");
  await combobox.waitFor({ state: "visible" });
  assert((await combobox.inputValue()) === "México", "combobox did not start with the controlled label");

  await combobox.focus();
  await page.locator('[data-slot="combobox-listbox"]').waitFor({ state: "visible" });
  assert((await combobox.getAttribute("aria-expanded")) === "true", "combobox did not expose expanded state");
  const initialActive = await combobox.getAttribute("aria-activedescendant");
  assert(Boolean(initialActive), "combobox did not set aria-activedescendant on open");

  await combobox.press("ArrowDown");
  const nextActive = await combobox.getAttribute("aria-activedescendant");
  assert(nextActive && nextActive !== initialActive, "ArrowDown did not move the active option");
  await combobox.press("Enter");
  await page.waitForFunction(
    () => document.querySelector("[data-combobox-value]")?.textContent === "es"
  );
  assert((await combobox.inputValue()) === "España", "Enter did not select the active option");
  assert((await combobox.getAttribute("aria-expanded")) === "false", "selection did not close the popup");

  await combobox.focus();
  await combobox.fill("zzz");
  await page.locator('[data-slot="combobox-empty"]').waitFor({ state: "visible" });
  assert((await search.innerText()) === "zzz", "onSearchChange did not report the query");
  await combobox.press("Escape");
  assert((await combobox.getAttribute("aria-expanded")) === "false", "Escape did not close the popup");
  assert((await combobox.inputValue()) === "España", "Escape did not restore the selected label");

  await page.getByRole("switch", { name: "Cargando" }).click();
  await combobox.click();
  await page.getByRole("status").filter({ hasText: "Cargando opciones" }).waitFor({ state: "visible" });
  assert((await combobox.getAttribute("aria-busy")) === "true", "loading state did not mark aria-busy");
  await combobox.press("Escape");
  await page.getByRole("switch", { name: "Cargando" }).click();

  await page.getByRole("switch", { name: "Error" }).click();
  await combobox.click();
  await page.getByRole("alert").filter({ hasText: "No se pudieron cargar los países" }).waitFor({ state: "visible" });
  assert((await combobox.getAttribute("aria-invalid")) === "true", "error state did not mark aria-invalid");
  await combobox.press("Escape");
  await page.getByRole("switch", { name: "Error" }).click();

  await page.getByRole("switch", { name: "Deshabilitado" }).click();
  assert(await combobox.isDisabled(), "disabled state did not disable the combobox");
  assert((await value.innerText()) === "es", "selection did not stay consumer-controlled");
});

check("combobox multiple: chips, toggle selection, filtering and removal work", async (page) => {
  await page.goto(`${base}/docs/components/combobox`, { waitUntil: "networkidle", timeout: 60000 });
  const combobox = page.getByRole("combobox", { name: "Mercados" });
  await combobox.waitFor({ state: "visible" });
  const root = page.locator('[data-slot="combobox"][data-multiple="true"]');
  const multiValue = page.locator("[data-combobox-multi-value]");
  assert((await combobox.inputValue()) === "", "multiple combobox input should start empty for search");
  assert((await multiValue.innerText()) === "mx,es", "multiple combobox did not start with controlled values");
  assert((await root.locator('[data-slot="combobox-chip"]').count()) === 2, "selected chips did not render");

  await page.getByRole("button", { name: "Quitar España" }).click();
  assert((await multiValue.innerText()) === "mx", "chip remove did not update values");

  await combobox.focus();
  const listbox = page.locator('[data-slot="combobox-listbox"]');
  await listbox.waitFor({ state: "visible" });
  assert((await listbox.getAttribute("aria-multiselectable")) === "true", "multiple listbox missing aria-multiselectable");
  await combobox.press("ArrowDown");
  await combobox.press("Enter");
  await page.waitForFunction(() => document.querySelector("[data-combobox-multi-value]")?.textContent === "mx,es");
  assert((await combobox.getAttribute("aria-expanded")) === "true", "Enter in multiple selection should keep the popup open");

  await combobox.fill("arg");
  await combobox.press("Enter");
  await page.waitForFunction(() => document.querySelector("[data-combobox-multi-value]")?.textContent === "mx,es,ar");
  assert((await combobox.getAttribute("aria-expanded")) === "true", "filtered selection closed the multiple popup");
  await combobox.press("Escape");
  assert((await combobox.getAttribute("aria-expanded")) === "false", "Escape did not close the multiple popup");

  await page.getByRole("button", { name: "Quitar México" }).click();
  assert((await multiValue.innerText()) === "es,ar", "removing a chip did not preserve the others");
  const hiddenValues = await root
    .locator('[data-slot="combobox-value"]')
    .evaluateAll((inputs) => inputs.map((input) => input.value));
  assert(
    JSON.stringify(hiddenValues) === JSON.stringify(["es", "ar"]),
    `hidden inputs did not expose selected values: ${hiddenValues.join(",")}`
  );
  await combobox.press("Backspace");
  assert((await multiValue.innerText()) === "es", "Backspace with empty query did not remove the last chip");
});

check("auth: modes, visibility, errors and consumer states work", async (page) => {
  await page.goto(`${base}/docs/blocks/auth/embed`, { waitUntil: "networkidle", timeout: 60000 });
  const title = page.locator('[data-slot="card-title"]');
  await page.locator('[data-slot="auth-form"]').waitFor({ state: "visible" });
  assert((await title.innerText()).includes("Inicia sesión"), "auth did not start in login mode");
  assert(
    (await page.getByRole("button", { name: "¿Olvidaste tu contraseña?" }).count()) === 1,
    "login forgot-password action is missing with a handler"
  );
  assert((await page.getByRole("button", { name: "GitHub" }).count()) === 1, "active providers did not render");
  await page.getByRole("button", { name: "GitHub" }).click();
  assert(
    (await page.locator("[data-auth-action]").innerText()).includes("OAuth GitHub"),
    "auth provider onClick is not observable"
  );

  const loginPassword = page.locator('input[name="password"]');
  const showPassword = page.getByRole("button", { name: "Mostrar contraseña" });
  assert((await loginPassword.getAttribute("type")) === "password", "password field did not start masked");
  assert((await showPassword.getAttribute("aria-pressed")) === "false", "show-password toggle missing aria-pressed=false");
  await showPassword.click();
  assert((await loginPassword.getAttribute("type")) === "text", "show-password toggle did not reveal text");
  assert((await page.getByRole("button", { name: "Ocultar contraseña" }).getAttribute("aria-pressed")) === "true", "password toggle did not update aria-pressed");
  await page.getByRole("button", { name: "Ocultar contraseña" }).click();

  await page.locator('input[name="email"]').fill("ana@example.com");
  await loginPassword.fill("123");
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.getByText("La contraseña debe tener al menos 6 caracteres.").waitFor({ state: "visible" });

  await loginPassword.fill("secreto1");
  const submit = page.getByRole("button", { name: "Entrar" });
  await submit.click();
  assert((await submit.getAttribute("aria-busy")) === "true", "login pending did not mark aria-busy");
  assert(await submit.isDisabled(), "login pending did not disable the submit button");
  await page.getByRole("alert").filter({ hasText: "El correo o la contraseña no coinciden" }).waitFor({ state: "visible" });

  await page.getByRole("button", { name: "Registro" }).click();
  await title.filter({ hasText: "Crea tu cuenta" }).waitFor({ state: "visible" });
  assert(
    (await page.getByText("Acepto los términos y la política de privacidad de la demo.").count()) === 1,
    "register terms slot did not render"
  );

  await page.getByRole("button", { name: "Recuperación" }).click();
  await title.filter({ hasText: "Recupera tu contraseña" }).waitFor({ state: "visible" });
  await page.locator('input[name="email"]').fill("ana@example.com");
  await page.getByRole("button", { name: "Enviar instrucciones" }).click();
  const success = page.getByRole("status").filter({ hasText: "Enviamos instrucciones de recuperación" });
  await success.waitFor({ state: "visible" });
  assert((await title.innerText()).includes("Revisa tu correo"), "recovery success title did not render");
  assert((await success.innerText()).includes("ana@example.com"), "recovery success did not reflect consumer result");
  await page.getByRole("button", { name: "Volver a iniciar sesión" }).last().click();
  await title.filter({ hasText: "Inicia sesión" }).waitFor({ state: "visible" });

  await page.getByRole("button", { name: "Reset" }).click();
  await title.filter({ hasText: "Restablece tu contraseña" }).waitFor({ state: "visible" });
  await page.locator('input[name="newPassword"]').fill("abcdefgh");
  await page.locator('input[name="confirmPassword"]').fill("otra");
  await page.getByRole("button", { name: "Guardar contraseña" }).click();
  await page.getByText("Las contraseñas no coinciden.").waitFor({ state: "visible" });

  await page.getByRole("button", { name: "Verificación" }).click();
  await title.filter({ hasText: "Verifica tu cuenta" }).waitFor({ state: "visible" });
  assert(
    (await page.locator('input[name="email"]').inputValue()) === "ana@example.com",
    "verification defaultValues did not prefill email"
  );
  const resend = page.getByRole("button", { name: "Reenviar código" });
  await resend.click();
  await page.waitForFunction(
    () =>
      Array.from(document.querySelectorAll("button")).some(
        (button) =>
          button.textContent?.includes("Reenviar código") &&
          button.getAttribute("aria-busy") === "true"
      )
  );
  await page.locator('input[name="code"]').fill("123456");
  await page.getByRole("button", { name: "Verificar cuenta" }).click();
  await page.getByRole("status").filter({ hasText: "El correo quedó verificado" }).waitFor({ state: "visible" });
  assert((await title.innerText()).includes("Cuenta verificada"), "verification success title did not render");

  await page.getByRole("button", { name: "Volver a iniciar sesión" }).last().click();
  await page.getByRole("button", { name: "Cambio de contraseña" }).click();
  await title.filter({ hasText: "Cambia tu contraseña" }).waitFor({ state: "visible" });
  await page.locator('input[name="currentPassword"]').fill("actual1");
  await page.locator('input[name="newPassword"]').fill("nueva123");
  await page.locator('input[name="confirmPassword"]').fill("nueva123");
  await page.getByRole("button", { name: "Cambiar contraseña" }).click();
  await page.getByRole("status").filter({ hasText: "Usa tu nueva contraseña" }).waitFor({ state: "visible" });
  assert((await title.innerText()).includes("Contraseña actualizada"), "change-password success title did not render");
});

check("settings block: avatar and delete actions are observable", async (page) => {
  await page.goto(`${base}/docs/blocks/settings/embed`, { waitUntil: "networkidle", timeout: 60000 });
  const action = page.locator("[data-settings-action]");
  await action.waitFor({ state: "visible" });
  await page.getByRole("button", { name: "Cambiar avatar" }).click();
  assert((await action.innerText()).includes("Cambiar avatar"), "avatar change handler did not run");
  await page.getByRole("button", { name: "Eliminar", exact: true }).click();
  assert((await action.innerText()).includes("Eliminar avatar"), "avatar remove handler did not run");
  await page.getByRole("button", { name: "Eliminar workspace" }).click();
  await page.getByRole("button", { name: "Eliminar definitivamente" }).click();
  assert((await action.innerText()).includes("Eliminar workspace"), "workspace delete handler did not run after confirmation");
});

check("error-state: retry control is observable", async (page) => {
  await page.goto(`${base}/docs/components/error-state`, { waitUntil: "networkidle", timeout: 60000 });
  const retryButton = page.locator('[data-slot="error-state"] button').first();
  await retryButton.waitFor({ state: "visible" });
  await retryButton.click();
  await page.waitForFunction(() => {
    const button = document.querySelector('[data-slot="error-state"] button');
    return Boolean(
      button &&
        (button.getAttribute("aria-busy") === "true" ||
          button.textContent?.includes("Reintentando"))
    );
  });
  assert((await retryButton.getAttribute("aria-busy")) === "true", "ErrorState retry did not enter retrying state");
});

check("sandbox: extra component controls update preview and generated code", async (page) => {
  await page.goto(`${base}/docs/components/toggle`, { waitUntil: "networkidle", timeout: 60000 });
  const preview = page.locator('[data-sandbox-theme] [data-slot="toggle"]');
  await preview.waitFor({ state: "visible", timeout: 60000 });
  assert(!(await preview.isDisabled()), "toggle preview did not start enabled");
  await page.getByRole("switch", { name: "Deshabilitado" }).click();
  await page.waitForFunction(() => {
    const toggle = document.querySelector('[data-sandbox-theme] [data-slot="toggle"]');
    return Boolean(toggle && toggle.hasAttribute("disabled"));
  });
  await page.getByRole("button", { name: "Código", exact: true }).click();
  const code = await page.locator("[data-sandbox-code] code").innerText();
  assert(code.includes("disabled"), "generated code did not reflect the disabled control");
});

check("data-table recipe: filter, sort, columns, selection and pagination work", async (page) => {
  await page.goto(`${base}/docs/guides/data-table`, { waitUntil: "networkidle", timeout: 60000 });
  const root = page.locator('[data-slot="data-table-demo"]');
  await root.waitFor({ state: "visible" });
  const total = page.locator("[data-table-total]");
  const selected = page.locator("[data-table-selected]");
  const query = page.locator("[data-table-query]");
  await page.locator('[data-slot="data-table-demo"] table').waitFor({ state: "visible" });
  assert((await total.innerText()) === "23", "data-table did not start with all mock rows");

  await page.getByLabel("Buscar facturas").fill("Ana");
  await page.waitForFunction(() => document.querySelector("[data-table-total]")?.textContent === "3");
  assert((await query.innerText()).includes("q=Ana"), "filter query was not reflected in server-side params");
  await page.getByLabel("Buscar facturas").fill("");
  await page.waitForFunction(() => document.querySelector("[data-table-total]")?.textContent === "23");

  await root.getByRole("button", { name: "Importe" }).click();
  assert((await root.locator('th[aria-sort="ascending"]').innerText()).includes("Importe"), "first sort click did not set ascending aria-sort");
  await root.getByRole("button", { name: "Importe" }).click();
  assert((await root.locator('th[aria-sort="descending"]').innerText()).includes("Importe"), "second sort click did not set descending aria-sort");

  await root.getByRole("button", { name: "Columnas" }).click();
  await page.getByRole("menuitemcheckbox", { name: "Importe" }).click();
  await page.waitForFunction(() => {
    const headers = Array.from(document.querySelectorAll('[data-slot="data-table-demo"] th'));
    return headers.length > 0 && !headers.some((header) => header.textContent?.includes("Importe"));
  });
  await page.keyboard.press("Escape");

  await root.locator('tbody [role="checkbox"]').first().click();
  assert((await selected.innerText()) === "1", "row checkbox did not update selected count");
  await root.getByRole("button", { name: "Exportar selección" }).click();
  assert((await page.locator("[data-table-action]").innerText()).includes("Exportar 1 filas"), "bulk action was not observable");

  await page.getByRole("link", { name: "Ir a la página siguiente" }).click();
  await page.waitForFunction(() => document.querySelector("[data-table-query]")?.textContent?.includes("page=2"));

  await root.getByRole("button", { name: "Error", exact: true }).click();
  await root.getByRole("alert").waitFor({ state: "visible" });
  await root.getByRole("button", { name: "Reintentar" }).click();
  await root.locator("table").waitFor({ state: "visible" });
});

check("sidebar: controlled open state works without remount", async (page) => {
  await page.goto(`${base}/docs/components/sidebar`, { waitUntil: "networkidle", timeout: 60000 });
  const wrapper = page.locator('[data-slot="sidebar-wrapper"]').first();
  await wrapper.waitFor({ state: "visible" });
  assert(
    (await wrapper.getAttribute("data-state")) === "expanded",
    "sidebar did not start expanded"
  );

  await page.getByRole("switch", { name: "Abierto" }).click();
  await page.waitForFunction(
    () => document.querySelector('[data-slot="sidebar-wrapper"]')?.getAttribute("data-state") === "collapsed"
  );
  assert(
    (await wrapper.getAttribute("data-state")) === "collapsed",
    "controlled open=false did not collapse the sidebar"
  );

  await page.locator('[data-slot="sidebar-trigger"]:visible').first().click();
  await page.waitForFunction(
    () => document.querySelector('[data-slot="sidebar-wrapper"]')?.getAttribute("data-state") === "expanded"
  );
  assert(
    (await wrapper.getAttribute("data-state")) === "expanded",
    "trigger did not call onOpenChange to expand the controlled sidebar"
  );
});

check("sidebar: submenu expands inline and opens a flyout in collapsed rail", async (page) => {
  await page.goto(`${base}/docs/components/sidebar`, { waitUntil: "networkidle", timeout: 60000 });
  const wrapper = page.locator('[data-slot="sidebar-wrapper"]').first();
  await wrapper.waitFor({ state: "visible" });
  const parent = page.getByRole("button", { name: "Proyectos" }).first();
  await parent.waitFor({ state: "visible" });

  assert(
    (await parent.getAttribute("aria-expanded")) === "true",
    "submenu parent did not start expanded from defaultOpen"
  );
  assert(
    await page.getByRole("link", { name: "Resumen" }).isVisible(),
    "inline submenu link is not visible while expanded"
  );

  await parent.click();
  await page.waitForFunction(
    () => document.querySelector('button[aria-label="Proyectos"]')?.getAttribute("aria-expanded") === "false"
  );
  await page.getByRole("link", { name: "Resumen" }).waitFor({ state: "hidden", timeout: 5000 });

  await parent.click();
  await page.waitForFunction(
    () => document.querySelector('button[aria-label="Proyectos"]')?.getAttribute("aria-expanded") === "true"
  );

  await page.getByRole("switch", { name: "Abierto" }).click();
  await page.waitForFunction(
    () => document.querySelector('[data-slot="sidebar-wrapper"]')?.getAttribute("data-state") === "collapsed"
  );
  await page.getByRole("link", { name: "Resumen" }).waitFor({ state: "hidden", timeout: 5000 });

  await parent.click();
  const flyout = page.getByRole("dialog", { name: "Proyectos" });
  await flyout.waitFor({ state: "visible" });
  const resumenLink = flyout.getByRole("link", { name: "Resumen" });
  const tareasLink = flyout.getByRole("link", { name: "Tareas" });
  assert(
    await resumenLink.evaluate((element) => document.activeElement === element),
    "flyout did not move focus to the first submenu item"
  );

  await page.keyboard.press("ArrowDown");
  assert(
    await tareasLink.evaluate((element) => document.activeElement === element),
    "ArrowDown did not move focus within the flyout submenu"
  );
  await page.keyboard.press("Escape");
  await flyout.waitFor({ state: "hidden" });

  await parent.click();
  await flyout.waitFor({ state: "visible" });
  await flyout.getByRole("link", { name: "Tareas" }).click();
  await flyout.waitFor({ state: "hidden" });
});

const selected = only && only !== true
  ? checks.filter((item) => String(only).split(",").some((needle) => item.name.includes(needle.trim())))
  : checks;

if (selected.length === 0) {
  console.error(`audit-block-behavior: --only matched no check`);
  cleanup();
  process.exit(1);
}

const report = {
  generatedAt: new Date().toISOString(),
  checks: [],
};
let failed = false;

try {
  await waitReady();
  const launchOptions = EXECUTABLE_PATH
    ? { executablePath: EXECUTABLE_PATH, args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"] }
    : {};
  const browser = await chromium.launch(launchOptions);
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    page.on("pageerror", (error) => {
      console.error(`pageerror: ${error.message}`);
      failed = true;
    });
    for (const item of selected) {
      try {
        await item.fn(page);
        report.checks.push({ name: item.name, status: "passed" });
        console.log(`✓ ${item.name}`);
      } catch (error) {
        failed = true;
        report.checks.push({ name: item.name, status: "failed", error: error.message });
        console.error(`✗ ${item.name}: ${error.message}`);
      }
    }
    await context.close();
  } finally {
    await browser.close();
  }

  mkdirSync(path.dirname(JSON_OUT), { recursive: true });
  writeFileSync(JSON_OUT, `${JSON.stringify(report, null, 2)}\n`);
  console.log(`report: ${path.relative(ROOT, JSON_OUT)}`);
  cleanup();
  process.exit(failed ? 1 : 0);
} catch (error) {
  console.error(`audit-block-behavior: ${error.message}`);
  cleanup();
  process.exit(1);
}
