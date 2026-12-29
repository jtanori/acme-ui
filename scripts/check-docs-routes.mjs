#!/usr/bin/env node
/**
 * HTTP smoke test for the production docs build (`next start`).
 *
 * Requires a previous `pnpm --filter docs build`. Starts the server on an
 * ephemeral free port, waits for it, checks key routes and headers, then kills
 * the child process. Fails if the port cannot be bound or the server dies.
 */
import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";
import { existsSync, readFileSync } from "node:fs";

const DOCS_DIR = path.resolve("apps/docs");
const NEXT_BIN = path.join(DOCS_DIR, "node_modules", "next", "dist", "bin", "next");

if (!existsSync(path.join(DOCS_DIR, ".next", "BUILD_ID"))) {
  console.error("docs route smoke: missing apps/docs/.next build — run `pnpm --filter docs build` first");
  process.exit(1);
}
if (!existsSync(NEXT_BIN)) {
  console.error(`docs route smoke: next binary not found at ${NEXT_BIN}`);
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

function waitForServer(url, timeoutMs = 60000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tick = async () => {
      if (serverExited) {
        return reject(new Error("server exited before becoming ready"));
      }
      // Only accept HTTP 200 when OUR child printed Ready: another listener
      // that grabbed the released loopback port between getFreePort() and
      // spawn() must not satisfy readiness.
      if (serverReady) {
        try {
          const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
          if (res.status === 200) return resolve();
        } catch {
          /* server still starting */
        }
      }
      if (Date.now() - start > timeoutMs) {
        return reject(new Error(`server did not become ready within ${timeoutMs}ms`));
      }
      setTimeout(tick, 500);
    };
    tick();
  });
}

const port = await getFreePort();
const base = `http://127.0.0.1:${port}`;
const child = spawn(process.execPath, [NEXT_BIN, "start", "-p", String(port), "-H", "127.0.0.1"], {
  cwd: DOCS_DIR,
  env: { ...process.env, NODE_ENV: "production" },
  stdio: ["ignore", "pipe", "pipe"],
});

let serverLogs = "";
let serverReady = false;
let serverExited = false;
child.once("exit", () => { serverExited = true; });
child.once("error", () => { serverExited = true; });
child.stdout.on("data", (d) => {
  serverLogs += d.toString();
  if (/Ready in/i.test(serverLogs)) serverReady = true;
});
child.stderr.on("data", (d) => { serverLogs += d.toString(); });

function cleanup() {
  if (!child.killed) child.kill("SIGTERM");
}
process.on("SIGINT", () => { cleanup(); process.exit(130); });
process.on("SIGTERM", () => { cleanup(); process.exit(143); });

let failures = 0;
let passed = 0;
function check(name, ok, detail = "") {
  if (ok) {
    passed += 1;
    console.log(`  ✓ ${name}`);
  } else {
    failures += 1;
    console.error(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

function paginationMatches(paginationHtml, prevHref, nextHref) {
  const anchors = Array.from(
    paginationHtml.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)
  );
  const prevAnchor = anchors.find((anchor) => anchor[2].includes("Anterior"));
  const nextAnchor = anchors.find((anchor) => anchor[2].includes("Siguiente"));
  const prevOk = prevHref ? prevAnchor?.[1] === prevHref : !prevAnchor;
  const nextOk = nextHref ? nextAnchor?.[1] === nextHref : !nextAnchor;
  return prevOk && nextOk;
}

try {
  await waitForServer(`${base}/api/health`);

  const pages = [
    ["/", "ACME-UI"],
    ["/docs", "Getting started"],
    ["/docs/adoption", "Adopción"],
    ["/docs/agents", "Plantillas para agentes"],
    ["/docs/agents/guides", "Guías por escenario"],
    ["/docs/agents/prompts", "Prompts y reglas"],
    ["/docs/guides/data-table", "Receta: data-table avanzada"],
    ["/docs/guides/i18n", "Guía de copy e i18n"],
    ["/docs/tokens", "Escala tipográfica"],
    ["/docs/rules", "Catálogo interactivo"],
    ["/docs/surfaces", "Visualizador de superficies"],
    ["/docs/components", "Forms &amp; Actions"],
    ["/docs/components/button", "Vista previa"],
    ["/docs/components/calendar", "Vista previa"],
    ["/docs/components/combobox", "Vista previa"],
    ["/docs/components/input-group", "Vista previa"],
    ["/docs/components/spinner", "Vista previa"],
    ["/docs/blocks", "Dashboard"],
    ["/docs/blocks/dashboard", "Desktop"],
    ["/docs/blocks/dashboard/docs", "Demo interactiva"],
    ["/docs/blocks/auth/docs", "Auth and Onboarding"],
    ["/docs/kitchen-sink/foundations", "Escalas de color"],
    ["/docs/kitchen-sink/forms-actions", "Actions and feedback"],
    ["/docs/kitchen-sink/overlays", "DropdownMenu"],
    ["/docs/kitchen-sink/data-navigation", "Sidebar"],
  ];

  for (const [route, needle] of pages) {
    const res = await fetch(`${base}${route}`, { redirect: "manual" });
    const html = await res.text();
    check(`GET ${route} -> 200`, res.status === 200, `got ${res.status}`);
    check(`GET ${route} contains "${needle}"`, html.includes(needle));
    const h1Count = (html.match(/<h1[\s>]/g) || []).length;
    check(`GET ${route} renders exactly one <h1>`, h1Count === 1, `got ${h1Count}`);
  }

  const siteData = JSON.parse(
    readFileSync(path.resolve("apps/docs/lib/generated/site.json"), "utf8")
  );
  const catalogData = JSON.parse(
    readFileSync(path.resolve("apps/docs/lib/generated/catalog.json"), "utf8")
  );
  const agentsCatalogSection = catalogData.sections.find((section) => section.id === "agents");
  check(
    "catalog puts Empezar con agentes in Getting Started and Agentes group",
    catalogData.sections
      .find((section) => section.id === "getting-started")
      ?.items.some((item) => item.href === "/docs/agents") &&
      agentsCatalogSection?.items.some((item) => item.href === "/docs/agents/guides") &&
      agentsCatalogSection?.items.some((item) => item.href === "/docs/agents/prompts") &&
      !catalogData.ecosystem.some((item) => item.href === "/docs/agents")
  );
  const agentGuideItems = (agentsCatalogSection?.items ?? []).filter((item) =>
    item.href.startsWith("/docs/agents/guides/")
  );
  check(
    "catalog lists scenario guide pages",
    agentGuideItems.length >= 6,
    `got ${agentGuideItems.length}`
  );
  for (const item of agentGuideItems) {
    const guideRes = await fetch(`${base}${item.href}`);
    const guideHtml = await guideRes.text();
    const slug = item.href.split("/").pop();
    const promptRes = await fetch(`${base}/agent/prompts/${slug}.md`);
    const promptBody = await promptRes.text();
    const promptType = (promptRes.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    check(
      `GET ${item.href} + /agent/prompts/${slug}.md`,
      guideRes.status === 200 &&
        guideHtml.includes(`<h1`) &&
        (guideHtml.match(/<h1[\s>]/g) || []).length === 1 &&
        guideHtml.includes(`/agent/prompts/${slug}.md`) &&
        promptRes.status === 200 &&
        promptType === "text/markdown" &&
        promptBody.includes("# Objetivo") &&
        promptBody.includes("Aceptación") &&
        promptBody.includes("https://ui.acme.dev/llms.txt")
    );
  }
  const landingHtml = await (await fetch(`${base}/`)).text();
  const normalizedLandingHtml = landingHtml.replace(/<!--\s*-->/g, "");
  check(
    "GET / shows version and inline agent prompt generator without Registry en vivo",
    normalizedLandingHtml.includes(`v${siteData.version}`) &&
      !normalizedLandingHtml.includes("30 UI · 8 Bloques") &&
      normalizedLandingHtml.includes('data-slot="agent-prompt-generator"') &&
      normalizedLandingHtml.includes('data-inline-page-name') &&
      normalizedLandingHtml.includes('placeholder="[NOMBRE DE LA PÁGINA]"') &&
      normalizedLandingHtml.includes('data-inline-scenario') &&
      normalizedLandingHtml.includes('data-inline-notes') &&
      !normalizedLandingHtml.includes("Registry en vivo") &&
      !normalizedLandingHtml.includes("prompt listo para copiar")
  );
  check(
    "GET / shows canonical registry counts",
    normalizedLandingHtml.includes(`Explorar los ${catalogData.totals.ui} componentes`)
  );
  const kitchenSinkFormsHtml = await (await fetch(`${base}/docs/kitchen-sink/forms-actions`)).text();
  check(
    "GET /docs/kitchen-sink/forms-actions has Stitch header and numbered cards",
    kitchenSinkFormsHtml.includes("ACME-UI / Kitchen sink:") &&
      kitchenSinkFormsHtml.includes("Forms &amp; Actions") &&
      // The label is derived from the catalogue, so the assertion derives it too:
      // a hardcoded count turns every new component into a false red here.
      kitchenSinkFormsHtml.includes(
        `${catalogData.sections.find((section) => section.id === "forms-actions")?.count} componentes`
      ) &&
      kitchenSinkFormsHtml.includes(`v${siteData.version}`) &&
      kitchenSinkFormsHtml.includes('id="actions-and-feedback"') &&
      kitchenSinkFormsHtml.includes('id="forms-and-validation"') &&
      kitchenSinkFormsHtml.includes("c01-actions") &&
      kitchenSinkFormsHtml.includes("c02-forms") &&
      kitchenSinkFormsHtml.includes('data-slot="input-group"') &&
      kitchenSinkFormsHtml.includes('aria-label="Mostrar contraseña"') &&
      kitchenSinkFormsHtml.includes('aria-label="En esta página"') &&
      kitchenSinkFormsHtml.includes('href="#actions-and-feedback"')
  );

  const kitchenSinkFoundationsHtml = await (
    await fetch(`${base}/docs/kitchen-sink/foundations`)
  ).text();
  check(
    "GET /docs/kitchen-sink/foundations includes FU1b typography and button heights",
    kitchenSinkFoundationsHtml.includes('id="escala-tipografica"') &&
      kitchenSinkFoundationsHtml.includes('id="alturas-de-boton"') &&
      kitchenSinkFoundationsHtml.includes('href="#escalas-de-color"')
  );

  const kitchenSinkOverlaysHtml = await (
    await fetch(`${base}/docs/kitchen-sink/overlays`)
  ).text();
  check(
    "GET /docs/kitchen-sink/overlays includes DropdownMenu section",
    kitchenSinkOverlaysHtml.includes('id="dropdown-menu"') &&
      kitchenSinkOverlaysHtml.includes("c05-dropdown-menu")
  );
  check(
    "GET /docs/kitchen-sink/overlays includes the Alert + Progress section",
    kitchenSinkOverlaysHtml.includes('id="alert-y-progress"') &&
      kitchenSinkOverlaysHtml.includes("c08-alert-progress") &&
      kitchenSinkOverlaysHtml.includes('data-slot="alert"') &&
      kitchenSinkOverlaysHtml.includes('data-slot="progress"') &&
      kitchenSinkOverlaysHtml.includes('role="progressbar"') &&
      kitchenSinkOverlaysHtml.includes('data-state="indeterminate"')
  );
  check(
    "GET /docs/kitchen-sink/forms-actions includes the toggles + sliders section",
    kitchenSinkFormsHtml.includes('id="toggles-y-sliders"') &&
      kitchenSinkFormsHtml.includes("c03-toggles") &&
      kitchenSinkFormsHtml.includes('data-slot="toggle-group"') &&
      kitchenSinkFormsHtml.includes('aria-pressed=') &&
      kitchenSinkFormsHtml.includes('data-slot="slider-thumb"')
  );

  const kitchenSinkDataHtml = await (
    await fetch(`${base}/docs/kitchen-sink/data-navigation`)
  ).text();
  check(
    "GET /docs/kitchen-sink/data-navigation includes Card, Empty, ErrorState, Page and Sidebar",
    ["card", "empty", "error-state", "page", "sidebar"].every((id) =>
      kitchenSinkDataHtml.includes(`id="${id}"`)
    )
  );
  check(
    "GET /docs/kitchen-sink/data-navigation includes the ScrollArea section",
    kitchenSinkDataHtml.includes('id="scroll-area"') &&
      kitchenSinkDataHtml.includes("c10-scroll-area") &&
      kitchenSinkDataHtml.includes('data-slot="scroll-area"') &&
      kitchenSinkDataHtml.includes('data-slot="scroll-area-viewport"')
  );

  check(
    "GET / shows shared interactive sandbox selector",
    normalizedLandingHtml.includes('id="sandbox-component"') &&
      normalizedLandingHtml.includes('aria-label="Seleccionar componente"') &&
      normalizedLandingHtml.includes("Controles") &&
      normalizedLandingHtml.includes("data-sandbox-theme-toggle=") &&
      normalizedLandingHtml.includes('data-sandbox-theme="light"') &&
      normalizedLandingHtml.includes("Tema claro del sandbox") &&
      normalizedLandingHtml.includes("Tema oscuro del sandbox")
  );

  const docsNavHtml = await (await fetch(`${base}/docs`)).text();
  check(
    "GET /docs includes slim utility bar",
    docsNavHtml.includes('aria-label="Ubicación actual"') &&
      // The name now comes from content (WCAG 2.5.3: the accessible name must
      // contain the visible "Buscar…"), so assert the text, not an aria-label.
      docsNavHtml.includes("Buscar en la documentación") &&
      docsNavHtml.includes('aria-label="Alternar tema"') &&
      docsNavHtml.includes('aria-label="GitHub de ACME-UI"') &&
      !docsNavHtml.includes('aria-label="Secciones de documentación"')
  );
  check(
    "GET /docs includes collapsible sidebar nav",
    docsNavHtml.includes('aria-label="Navegación de documentación"') &&
      docsNavHtml.includes('aria-expanded="true"') &&
      docsNavHtml.includes('aria-expanded="false"') &&
      docsNavHtml.includes("data-sidebar-group-toggle=") &&
      docsNavHtml.includes("data-sidebar-chevron=") &&
      docsNavHtml.includes('aria-controls="sidebar-group-')
  );

  const componentDetailHtml = await (await fetch(`${base}/docs/components/button`)).text();
  const topBarBreadcrumb = componentDetailHtml.match(
    /<nav[^>]*aria-label="Ubicación actual"[^>]*>[\s\S]*?<\/nav>/
  );
  const componentSections = [
    "descripcion",
    "vista-previa",
    "instalacion",
    "variantes-y-tamanos",
    "estados",
    "api-props",
    "anatomia-y-slots",
    "a11y",
  ];
  const sectionPositions = componentSections.map((id) => componentDetailHtml.indexOf(`id="${id}"`));
  const sectionsInOrder = sectionPositions.every(
    (position, index) => position >= 0 && (index === 0 || position > sectionPositions[index - 1])
  );
  check(
    "GET /docs/components/button is linear with TOC and single global breadcrumb",
    !componentDetailHtml.includes('role="tablist"') &&
      sectionsInOrder &&
      componentDetailHtml.includes('aria-label="En esta página"') &&
      componentDetailHtml.includes('href="#descripcion"') &&
      componentDetailHtml.includes('data-heading-copy="descripcion"') &&
      componentDetailHtml.includes("Descripción") &&
      componentDetailHtml.includes("Vista previa interactiva") &&
      componentDetailHtml.includes("Instalación") &&
      // One preview surface: the sandbox *is* the preview, so there is no
      // separate `#sandbox` section duplicating the demo.
      !componentDetailHtml.includes('id="sandbox"') &&
      componentDetailHtml.includes("Variantes y tamaños") &&
      componentDetailHtml.includes("Estados") &&
      componentDetailHtml.includes("API Props") &&
      componentDetailHtml.includes("Anatomía y slots") &&
      componentDetailHtml.includes("A11y") &&
      !componentDetailHtml.includes('aria-label="breadcrumb"') &&
      componentDetailHtml.includes("<h1") &&
      componentDetailHtml.includes(">Button</h1>") &&
      Boolean(
        topBarBreadcrumb &&
          topBarBreadcrumb[0].includes("Componentes") &&
          topBarBreadcrumb[0].includes("Button")
      )
  );

  const allUiItems = JSON.parse(
    readFileSync(path.resolve("packages/registry/registry.json"), "utf8")
  ).items.filter((item) => item.type === "registry:ui");
  const missingSandboxControls = [];
  for (const item of allUiItems) {
    const res = await fetch(`${base}/docs/components/${item.name}`);
    const html = await res.text();
    if (
      res.status !== 200 ||
      !html.includes('data-sandbox-controls="true"') ||
      html.includes("Este componente no expone controles")
    ) {
      missingSandboxControls.push(item.name);
    }
  }
  check(
    `all ${allUiItems.length} UI component pages expose sandbox controls`,
    missingSandboxControls.length === 0,
    missingSandboxControls.join(", ")
  );

  const dataTableRecipeHtml = await (await fetch(`${base}/docs/guides/data-table`)).text();
  const tableComponentHtml = await (await fetch(`${base}/docs/components/table`)).text();
  const paginationComponentHtml = await (await fetch(`${base}/docs/components/pagination`)).text();
  check(
    "GET /docs/guides/data-table includes functional demo and links from table/pagination",
    dataTableRecipeHtml.includes('id="demo"') &&
      dataTableRecipeHtml.includes('href="/docs/components/table"') &&
      dataTableRecipeHtml.includes('href="/docs/components/pagination"') &&
      dataTableRecipeHtml.includes('href="/docs/components/checkbox"') &&
      dataTableRecipeHtml.includes('href="/docs/components/dropdown-menu"') &&
      dataTableRecipeHtml.includes('href="/docs/components/data-state"') &&
      tableComponentHtml.includes('href="/docs/guides/data-table"') &&
      paginationComponentHtml.includes('href="/docs/guides/data-table"')
  );

  const i18nGuideHtml = await (await fetch(`${base}/docs/guides/i18n`)).text();
  const adoptionHtml = await (await fetch(`${base}/docs/adoption`)).text();
  check(
    "GET /docs/guides/i18n is published and linked from adoption",
    i18nGuideHtml.includes("Guía de copy e i18n") &&
      i18nGuideHtml.includes("next-intl") &&
      i18nGuideHtml.includes("react-i18next") &&
      i18nGuideHtml.includes("defaultComboboxMessages") &&
      i18nGuideHtml.includes("#199") &&
      i18nGuideHtml.includes("#203") &&
      adoptionHtml.includes('href="/docs/guides/i18n"')
  );

  const standaloneShellHtml = await (await fetch(`${base}/docs/blocks/crud`)).text();
  const blockDocHtml = await (await fetch(`${base}/docs/blocks/crud/docs`)).text();
  const blockSections = ["demo", "instalacion", "estructura", "reglas", "checklist", "api-props", "a11y"];
  const blockPositions = blockSections.map((id) => blockDocHtml.indexOf(`id="${id}"`));
  check(
    "GET /docs/blocks/crud/docs is linear: demo, contract prose, then tables",
    blockPositions.every(
      (position, index) => position >= 0 && (index === 0 || position > blockPositions[index - 1])
    ) &&
      !blockDocHtml.includes('role="tablist"') &&
      // The tab bar used to duplicate the prose: the Instalación heading comes
      // from the MDX only, so it is rendered exactly once.
      blockDocHtml.split('id="instalacion"').length - 1 === 1 &&
      blockDocHtml.includes('href="#demo"') &&
      blockDocHtml.includes('href="#estructura"') &&
      blockDocHtml.includes('href="#api-props"') &&
      // The standalone shell links to the docs; the docs must link back, or the
      // full-screen version is unreachable from the block's page.
      blockDocHtml.includes('href="/docs/blocks/crud"') &&
      blockDocHtml.includes('aria-label="Abrir crud en pantalla completa"') &&
      standaloneShellHtml.includes('href="/docs/blocks/crud/docs"')
  );

  const spinnerHtml = await (await fetch(`${base}/docs/components/spinner`)).text();
  check(
    "GET /docs/components/spinner uses canonical title",
    spinnerHtml.includes(">Spinner</h1>") &&
      spinnerHtml.includes('aria-label="Ubicación actual"')
  );
  check(
    "GET /docs/components/spinner shows non-applicable section info",
    spinnerHtml.includes("Spinner no tiene variantes ni tamaños predefinidos") &&
      spinnerHtml.includes("Spinner no tiene estados visuales adicionales")
  );

  const inputGroupHtml = await (await fetch(`${base}/docs/components/input-group`)).text();
  check(
    "GET /docs/components/input-group renders InputGroup preview with Kbd and password toggle",
    inputGroupHtml.includes('data-slot="input-group"') &&
      inputGroupHtml.includes('data-slot="input-group-addon"') &&
      inputGroupHtml.includes('data-slot="input-group-button"') &&
      inputGroupHtml.includes('aria-label="Mostrar contraseña"') &&
      inputGroupHtml.includes('aria-pressed="false"') &&
      inputGroupHtml.includes("⌘K")
  );
  check(
    "GET /docs/components/button keeps variant and state matrices",
    componentDetailHtml.includes("variant \\ size") &&
      componentDetailHtml.includes("loading (aria-busy)")
  );

  const componentPagination = componentDetailHtml.match(
    /<nav[^>]*aria-label="Paginación de documentación"[^>]*>[\s\S]*?<\/nav>/
  );
  check(
    "GET /docs/components/button has prev/next pagination",
    Boolean(
      componentPagination &&
        paginationMatches(
          componentPagination[0],
          "/docs/components",
          "/docs/components/spinner"
        )
    )
  );

  const docsPagination = docsNavHtml.match(
    /<nav[^>]*aria-label="Paginación de documentación"[^>]*>[\s\S]*?<\/nav>/
  );
  check(
    "GET /docs shows first-page pagination",
    Boolean(docsPagination && paginationMatches(docsPagination[0], undefined, "/docs/getting-started"))
  );

  const lastDocsHtml = await (await fetch(`${base}/docs/changelog`)).text();
  const lastDocsPagination = lastDocsHtml.match(
    /<nav[^>]*aria-label="Paginación de documentación"[^>]*>[\s\S]*?<\/nav>/
  );
  check(
    "GET /docs/changelog shows last-page pagination",
    Boolean(
      lastDocsPagination &&
        paginationMatches(lastDocsPagination[0], "/docs/migration", undefined)
    )
  );

  const tokensHtml = await (await fetch(`${base}/docs/tokens`)).text();
  check(
    "GET /docs/tokens has anchored headings and right TOC",
    tokensHtml.includes('id="01-tokens"') &&
      tokensHtml.includes('id="02-escalas"') &&
      tokensHtml.includes('id="03-profundidad"') &&
      tokensHtml.includes('id="escala-tipografica"') &&
      tokensHtml.includes('id="alturas-de-boton"') &&
      tokensHtml.includes('id="capa-1-primitivos-paleta-stitch-grupo-a-en-oklch"') &&
      tokensHtml.includes('id="z-index-jerarquia-inviolable-r15"') &&
      tokensHtml.includes('href="#capa-1-primitivos-paleta-stitch-grupo-a-en-oklch"') &&
      tokensHtml.includes('href="#01-tokens"') &&
      tokensHtml.includes('aria-label="En esta página"') &&
      tokensHtml.includes("data-toc-link=") &&
      tokensHtml.includes("data-heading-copy=")
  );
  const tokensPagination = tokensHtml.match(
    /<nav[^>]*aria-label="Paginación de documentación"[^>]*>[\s\S]*?<\/nav>/
  );
  check(
    "GET /docs/tokens has prev/next pagination",
    Boolean(
      tokensPagination &&
        paginationMatches(tokensPagination[0], "/docs/agents/prompts", "/docs/theming")
    )
  );
  check(
    "GET /docs/tokens TOC includes interactive section anchors",
    tokensHtml.includes('id="tokens-tabla-interactiva"') &&
      tokensHtml.includes('id="escalas-radio-motion-interactivo"') &&
      tokensHtml.includes('id="profundidad-z-index-interactivo"')
  );

  // Sidebar rail: the group toggles must be real controls with an explicit
  // state, and at least the active group must be open on load. (#120 follow-up)
  const railHtml = await (await fetch(`${base}/docs/components/button`)).text();
  const railToggles = (railHtml.match(/data-sidebar-group-toggle="/g) || []).length;
  const railOpenGroups = (railHtml.match(/data-sidebar-group="[^"]+" data-state="open"/g) || []).length;
  const railMissingExpanded = (railHtml.match(/data-sidebar-group-toggle="[^"]+"(?!\s+aria-expanded)/g) || []).length;
  check("docs rail renders 9 group toggles", railToggles === 9, `got ${railToggles}`);
  check("docs rail opens the active group on load", railOpenGroups >= 1, `got ${railOpenGroups}`);
  check(
    "docs rail toggles all expose aria-expanded",
    railMissingExpanded === 0,
    `${railMissingExpanded} without aria-expanded`
  );
  const railGroupIcons = (railHtml.match(/data-sidebar-group-icon="true"/g) || []).length;
  check(
    "docs rail renders layered rail: group icons and active surface",
    railGroupIcons === 9 &&
      railHtml.includes('data-active="true"') &&
      railHtml.includes('aria-current="page"') &&
      railHtml.includes("data-sidebar-group-toggle=")
  );

  const blockFullHtml = await (await fetch(`${base}/docs/blocks/dashboard`)).text();
  check(
    "GET /docs/blocks/dashboard renders full-screen BlockShell",
    blockFullHtml.includes('aria-label="Viewport"') &&
      blockFullHtml.includes("Desktop") &&
      blockFullHtml.includes("Móvil") &&
      blockFullHtml.includes("registry:block") &&
      blockFullHtml.includes("/r/dashboard.json") &&
      !blockFullHtml.includes('aria-label="Navegación de documentación"') &&
      !blockFullHtml.includes('aria-label="Paginación de documentación"')
  );

  // #105: the preview frame needs a *definite* height. With `min-h-svh` the
  // flex-1 main could not resolve and the iframe collapsed to its intrinsic
  // height, leaving the rest of the page blank.
  const BLOCK_NAMES = [
    "shell",
    "crud",
    "dashboard",
    "empty-first",
    "master-detail",
    "three-column",
    "settings",
    "auth",
  ];
  const blockFrameFailures = [];
  const blockEmbedHtml = {};
  for (const name of BLOCK_NAMES) {
    const html = await (await fetch(`${base}/docs/blocks/${name}`)).text();
    const hasDefiniteFrame = html.includes(
      "flex h-svh flex-col overflow-hidden bg-background"
    );
    const hasIndefiniteFrame = html.includes("min-h-svh flex-col bg-background");
    const hasFullIframe = /<iframe[^>]*class="[^"]*h-full[^"]*w-full/.test(html);
    if (!hasDefiniteFrame || hasIndefiniteFrame || !hasFullIframe) {
      blockFrameFailures.push(
        `${name}${hasDefiniteFrame ? "" : " sin h-svh"}${hasIndefiniteFrame ? " con min-h-svh" : ""}${hasFullIframe ? "" : " sin iframe h-full"}`
      );
    }
    blockEmbedHtml[name] = await (await fetch(`${base}/docs/blocks/${name}/embed`)).text();
  }
  check(
    "all 8 block previews use a definite-height frame + h-full iframe",
    blockFrameFailures.length === 0,
    blockFrameFailures.join("; ")
  );

  // #105: a demo bar must live inside the shell content column. Stacked above
  // the shell it overflows the iframe by its own height *and* renders behind
  // the block's fixed sidebar.
  const SHELL_DEMO_BLOCKS = ["crud", "dashboard", "empty-first", "master-detail"];
  const misplacedBars = SHELL_DEMO_BLOCKS.filter((name) => {
    const html = blockEmbedHtml[name];
    const barAt = html.indexOf('data-slot="demo-bar"');
    const mainAt = html.indexOf("<main");
    return barAt === -1 || mainAt === -1 || barAt < mainAt;
  });
  check(
    "demo bars render inside the block content column, not above the shell",
    misplacedBars.length === 0,
    misplacedBars.length ? `fuera de <main>: ${misplacedBars.join(", ")}` : ""
  );

  // #105: the CRUD table must actually reach the preview (rows, not a blank pane).
  const crudEmbedRows = (blockEmbedHtml.crud.match(/<tr/g) ?? []).length;
  check(
    "GET /docs/blocks/crud/embed renders the users table",
    blockEmbedHtml.crud.includes("<table") && crudEmbedRows > 1,
    `rows: ${crudEmbedRows}`
  );

  const blockContractHtml = await (await fetch(`${base}/docs/blocks/dashboard/docs`)).text();
  check(
    "GET /docs/blocks/dashboard/docs renders contract in docs shell",
    blockContractHtml.includes('aria-label="Navegación de documentación"') &&
      blockContractHtml.includes('aria-label="Ubicación actual"') &&
      !blockContractHtml.includes('aria-label="breadcrumb"') &&
      blockContractHtml.includes("Bloques") &&
      blockContractHtml.includes("Docs") &&
      // Linear, TOC-driven: demo first, contract prose next, no tab bar.
      blockContractHtml.includes('id="demo"') &&
      blockContractHtml.includes('aria-label="En esta página"') &&
      blockContractHtml.includes('href="#estructura"') &&
      !blockContractHtml.includes('role="tablist"')
  );

  const blockContractPagination = blockContractHtml.match(
    /<nav[^>]*aria-label="Paginación de documentación"[^>]*>[\s\S]*?<\/nav>/
  );
  check(
    "GET /docs/blocks/dashboard/docs has prev/next pagination",
    Boolean(
      blockContractPagination &&
        paginationMatches(
          blockContractPagination[0],
          "/docs/blocks/shell/docs",
          "/docs/blocks/crud/docs"
        )
    )
  );

  const healthRes = await fetch(`${base}/api/health`);
  const health = await healthRes.json().catch(() => null);
  const healthRegistryData = JSON.parse(readFileSync(path.resolve("packages/registry/registry.json"), "utf8"));
  const healthSiteData = JSON.parse(readFileSync(path.resolve("apps/docs/lib/generated/site.json"), "utf8"));
  const healthDocsPackage = JSON.parse(readFileSync(path.resolve("apps/docs/package.json"), "utf8"));
  const generatedRulesData = JSON.parse(readFileSync(path.resolve("apps/docs/lib/generated/rules.json"), "utf8"));
  check("GET /api/health -> 200 JSON", healthRes.status === 200 && health?.status === "ok");
  check(
    "GET /api/health reports canonical contractsVersion",
    health?.contractsVersion === healthSiteData.version,
    `expected ${healthSiteData.version}, got ${health?.contractsVersion}`
  );
  check(
    "GET /api/health reports app package version",
    health?.version === healthDocsPackage.version,
    `expected ${healthDocsPackage.version}, got ${health?.version}`
  );
  check(
    "GET /api/health counts registry items without index",
    health?.registry?.itemsCount === healthRegistryData.items.length,
    `expected ${healthRegistryData.items.length}, got ${health?.registry?.itemsCount}`
  );

  const regRes = await fetch(`${base}/r/button.json`);
  const regBody = await regRes.text();
  const headers = regRes.headers;
  const contentType = headers.get("content-type") || "";
  const mediaType = contentType.split(";")[0].trim().toLowerCase();
  const cacheControl = headers.get("cache-control") || "";
  const cacheDirectives = new Map(
    cacheControl.split(",").map((part) => {
      const [key, ...rest] = part.trim().split("=");
      return [key.trim().toLowerCase(), rest.join("=").trim().replace(/^"|"$/g, "")];
    })
  );
  check("GET /r/button.json -> 200", regRes.status === 200);
  check(
    "/r/button.json content-type is application/json",
    mediaType === "application/json",
    contentType || "missing"
  );
  check(
    "/r/button.json CORS Access-Control-Allow-Origin: *",
    headers.get("access-control-allow-origin") === "*",
    headers.get("access-control-allow-origin") || "missing"
  );
  check(
    "/r/button.json Cache-Control public + max-age=3600",
    cacheDirectives.get("public") !== undefined && cacheDirectives.get("max-age") === "3600",
    cacheControl || "missing"
  );
  check("/r/button.json body parses and has name=button", (() => {
    try { return JSON.parse(regBody).name === "button"; } catch { return false; }
  })());

  const publicRegistryFiles = ["index.json", "contracts.json", "tokens.json", "rules.json"];
  const publicRegistryBodies = {};
  for (const file of publicRegistryFiles) {
    const res = await fetch(`${base}/r/${file}`);
    const body = await res.text();
    let parsed = null;
    try {
      parsed = JSON.parse(body);
    } catch {
      parsed = null;
    }
    const h = res.headers;
    check(`GET /r/${file} -> 200 JSON`, res.status === 200 && parsed !== null);
    check(
      `/r/${file} CORS + cache`,
      h.get("access-control-allow-origin") === "*" &&
        (h.get("cache-control") || "").includes("max-age=3600")
    );
    publicRegistryBodies[file] = parsed;
  }

  const publicIndex = publicRegistryBodies["index.json"];
  check(
    "/r/index.json exposes enriched metadata for every registry item",
    Array.isArray(publicIndex) &&
      publicIndex.length === healthRegistryData.items.length &&
      publicIndex.every((item, index) => {
        const source = healthRegistryData.items[index];
        return (
          item.name === source.name &&
          item.type === source.type &&
          typeof item.title === "string" &&
          typeof item.description === "string" &&
          Array.isArray(item.files) &&
          item.files.length === source.files.length &&
          Array.isArray(item.registryDependencies ?? []) &&
          (item.registryDependencies ?? []).every((dep) => dep.startsWith("@acme/"))
        );
      }),
    `expected ${healthRegistryData.items.length} enriched entries`
  );

  const publicContracts = publicRegistryBodies["contracts.json"];
  check(
    "/r/contracts.json exposes component contracts",
    Boolean(publicContracts && typeof publicContracts.button?.api === "string" && publicContracts.button.api.length > 0)
  );
  const publicTokens = publicRegistryBodies["tokens.json"];
  check(
    "/r/tokens.json exposes light/dark tokens",
    Boolean(
      publicTokens?.light?.["scrim"] &&
        publicTokens.light["primary-soft-foreground"] &&
        publicTokens.dark?.["scrim"]
    )
  );
  const publicRules = publicRegistryBodies["rules.json"];
  check(
    "/r/rules.json exposes all SPEC rules",
    Boolean(
      publicRules &&
        publicRules.count === generatedRulesData.count &&
        publicRules.rules?.length === generatedRulesData.rules.length
    )
  );
  const registryItems = healthRegistryData.items;
  const registryCounts = registryItems.reduce((acc, item) => {
    acc[item.type] = (acc[item.type] ?? 0) + 1;
    return acc;
  }, {});
  const llmsRes = await fetch(`${base}/llms.txt`);
  const llmsBody = await llmsRes.text();
  const llmsContentType = (llmsRes.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  check("GET /llms.txt -> 200", llmsRes.status === 200);
  check("/llms.txt content-type is text/plain", llmsContentType === "text/plain", llmsContentType || "missing");
  check(
    "/llms.txt includes identity, default registry URL and install commands",
    llmsBody.includes("# ACME-UI") &&
      llmsBody.includes("https://ui.acme.dev") &&
      !llmsBody.includes("https://ui.acme.dev//") &&
      llmsBody.includes("npx shadcn@latest add https://ui.acme.dev/r/theme-base.json") &&
      llmsBody.includes("npx shadcn@latest add @acme/button")
  );
  check(
    "/llms.txt catalog derives counts from registry.json",
    llmsBody.includes(
      `(${registryItems.length} items: ${registryCounts["registry:ui"] ?? 0} UI · ${registryCounts["registry:block"] ?? 0} bloques · ${registryCounts["registry:theme"] ?? 0} theme · ${registryCounts["registry:lib"] ?? 0} lib)`
    )
  );
  const missingLlmsItems = registryItems.filter(
    (item) =>
      !llmsBody.includes(`https://ui.acme.dev/r/${item.name}.json`) ||
      !llmsBody.includes(`**${item.title ?? item.name}**`)
  );
  check(
    "/llms.txt links every registry item to /r/<name>.json",
    missingLlmsItems.length === 0,
    missingLlmsItems.map((item) => item.name).join(", ")
  );
  const missingLlmsRules = Array.from({ length: generatedRulesData.count }, (_, index) => `R${index + 1}`).filter(
    (id) => !llmsBody.includes(`**${id}**`)
  );
  check(
    "/llms.txt summarizes every SPEC rule",
    missingLlmsRules.length === 0 && llmsBody.includes(`## Reglas de SPEC.md (${generatedRulesData.count})`),
    missingLlmsRules.join(", ")
  );
  check(
    "/llms.txt includes tokens, z-tiers and R19 state machine",
    llmsBody.includes("## Tokens semánticos") &&
      llmsBody.includes("--z-popover") &&
      llmsBody.includes("--z-tooltip") &&
      llmsBody.includes("`pending > error > empty > success`") &&
      llmsBody.includes("/r/tokens.json") &&
      llmsBody.includes("/r/contracts.json")
  );
  check(
    "/llms.txt links agent templates",
    llmsBody.includes("/agent/agent-rules.md") &&
      llmsBody.includes("/agent/prompts/build-page.md") &&
      llmsBody.includes("/agent/prompts/discover-tokens.md") &&
      llmsBody.includes("/agent/prompts/theme.md") &&
      llmsBody.includes("/docs/agents/guides") &&
      llmsBody.includes("/docs/agents/guides/landing-page") &&
      llmsBody.includes("/agent/prompts/landing-page.md") &&
      llmsBody.includes("/docs/guides/data-table") &&
      llmsBody.includes("/docs/guides/i18n")
  );

  const rulesTemplateRes = await fetch(`${base}/agent/agent-rules.md`);
  const rulesTemplateBody = await rulesTemplateRes.text();
  const rulesTemplateType = (rulesTemplateRes.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  check("GET /agent/agent-rules.md -> 200 markdown", rulesTemplateRes.status === 200 && rulesTemplateType === "text/markdown", rulesTemplateType || "missing");
  check(
    "/agent/agent-rules.md includes consumer rules, endpoints, tokens, z-tiers and R19",
    rulesTemplateBody.includes("CLAUDE.md") &&
      rulesTemplateBody.includes(".cursorrules") &&
      rulesTemplateBody.includes(".windsurfrules") &&
      rulesTemplateBody.includes("https://ui.acme.dev/llms.txt") &&
      rulesTemplateBody.includes("https://ui.acme.dev/r/index.json") &&
      rulesTemplateBody.includes("npx shadcn@latest add @acme/button") &&
      rulesTemplateBody.includes("bg-card") &&
      rulesTemplateBody.includes("--neutral-") &&
      rulesTemplateBody.includes("--z-popover") &&
      rulesTemplateBody.includes("`pending > error > empty > success`")
  );
  const missingRulesBlocks = registryItems
    .filter((item) => item.type === "registry:block")
    .filter((block) => !rulesTemplateBody.includes(`\`${block.name}\``));
  check(
    "/agent/agent-rules.md derives available blocks from registry",
    missingRulesBlocks.length === 0,
    missingRulesBlocks.map((block) => block.name).join(", ")
  );
  const pagePromptRes = await fetch(`${base}/agent/prompts/build-page.md`);
  const pagePromptBody = await pagePromptRes.text();
  const pagePromptType = (pagePromptRes.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  check("GET /agent/prompts/build-page.md -> 200 markdown", pagePromptRes.status === 200 && pagePromptType === "text/markdown", pagePromptType || "missing");
  check(
    "/agent/prompts/build-page.md has 3 steps and real block catalog",
    pagePromptBody.includes("[NOMBRE DE LA PÁGINA]") &&
      pagePromptBody.includes("## Paso 1 — Descubrimiento") &&
      pagePromptBody.includes("## Paso 2 — Instalación") &&
      pagePromptBody.includes("## Paso 3 — Construcción") &&
      pagePromptBody.includes("https://ui.acme.dev/llms.txt") &&
      pagePromptBody.includes("npx shadcn@latest add @acme/")
  );
  const missingPromptBlocks = registryItems
    .filter((item) => item.type === "registry:block")
    .filter((block) => !pagePromptBody.includes(`\`${block.name}\``));
  check(
    "/agent/prompts/build-page.md derives blocks from registry",
    missingPromptBlocks.length === 0,
    missingPromptBlocks.map((block) => block.name).join(", ")
  );
  // Runtime env override: NEXT_PUBLIC_REGISTRY_URL custom (with trailing slash)
  // must be normalized and injected into /llms.txt without double slashes.
  {
    const customPort = await getFreePort();
    const customBase = `http://127.0.0.1:${customPort}`;
    const customEnvUrl = "https://registry.example.test/";
    const customChild = spawn(
      process.execPath,
      [NEXT_BIN, "start", "-p", String(customPort), "-H", "127.0.0.1"],
      {
        cwd: DOCS_DIR,
        env: {
          ...process.env,
          NODE_ENV: "production",
          NEXT_PUBLIC_REGISTRY_URL: customEnvUrl,
          REGISTRY_URL: "",
        },
        stdio: ["ignore", "pipe", "pipe"],
      }
    );
    let customLogs = "";
    let customReady = false;
    let customExited = false;
    customChild.once("exit", () => {
      customExited = true;
    });
    customChild.once("error", () => {
      customExited = true;
    });
    customChild.stdout.on("data", (d) => {
      customLogs += d.toString();
      if (/Ready in/i.test(customLogs)) customReady = true;
    });
    customChild.stderr.on("data", (d) => {
      customLogs += d.toString();
    });
    try {
      const start = Date.now();
      while (!customReady && !customExited && Date.now() - start < 60000) {
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
      if (!customReady) throw new Error("custom-env server did not become ready");
      const customRes = await fetch(`${customBase}/llms.txt`);
      const customBody = await customRes.text();
      check(
        "/llms.txt uses NEXT_PUBLIC_REGISTRY_URL at runtime without double slash",
        customRes.status === 200 &&
          customBody.includes("Registry base URL: https://registry.example.test") &&
          customBody.includes("https://registry.example.test/r/button.json") &&
          !customBody.includes("https://registry.example.test//") &&
          !customBody.includes("https://ui.acme.dev")
      );
      const customRules = await (await fetch(`${customBase}/agent/agent-rules.md`)).text();
      const customPrompt = await (await fetch(`${customBase}/agent/prompts/build-page.md`)).text();
      check(
        "/agent templates use NEXT_PUBLIC_REGISTRY_URL at runtime without double slash",
        customRules.includes("Registry base: `https://registry.example.test`") &&
          customRules.includes("https://registry.example.test/llms.txt") &&
          customRules.includes("https://registry.example.test/r/index.json") &&
          customRules.includes("npx shadcn@latest add https://registry.example.test/r/theme-base.json") &&
          customPrompt.includes("https://registry.example.test/llms.txt") &&
          customPrompt.includes("npx shadcn@latest add https://registry.example.test/r/theme-base.json") &&
          !customRules.includes("https://registry.example.test//") &&
          !customPrompt.includes("https://registry.example.test//") &&
          !customRules.includes("__REGISTRY_URL__") &&
          !customPrompt.includes("__REGISTRY_URL__") &&
          !customRules.includes("https://ui.acme.dev/llms.txt") &&
          !customRules.includes("https://ui.acme.dev/r/") &&
          !customPrompt.includes("https://ui.acme.dev")
      );
    } finally {
      if (!customChild.killed) customChild.kill("SIGTERM");
    }
  }

  check("spawned server process stayed alive", !serverExited);

  for (const [file, needle] of [
    ["/agent/prompts/discover-tokens.md", "Token discovery prompt"],
    ["/agent/prompts/theme.md", "Custom theme generation prompt"],
  ]) {
    const res = await fetch(`${base}${file}`);
    const body = await res.text();
    check(`GET ${file} -> 200`, res.status === 200 && body.includes(needle));
  }
} catch (err) {
  failures += 1;
  console.error(`docs route smoke failed: ${err.message}`);
  if (serverLogs.trim()) console.error(serverLogs.split("\n").slice(-15).join("\n"));
} finally {
  cleanup();
}

console.log(`\ndocs route smoke: ${passed} passed, ${failures} failed`);
if (failures > 0) process.exit(1);
console.log("docs route smoke OK");
