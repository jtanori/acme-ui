import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "fs";
import { join } from "path";

import { AGENT_SCENARIOS } from "../lib/agent-scenarios";

const ROOT = join(import.meta.dirname, "..", "..", "..");
const REGISTRY_DIR = join(ROOT, "packages", "registry");
const DOCS_DIR = join(ROOT, "apps", "docs");
const CONTRACTS_DIR = join(REGISTRY_DIR, "contracts");
const GENERATED_DIR = join(DOCS_DIR, "lib", "generated");

export interface ContractInfo {
  name: string;
  type: string;
  files: string[];
  dependencies: string[];
  registryDependencies: string[];
  surface: string;
  api: string;
  anatomy: string;
  structure: string;
  rules: string;
  states: string;
  a11y: string;
  checklist: string[];
  slots: string[];
  fields: Record<string, string>;
}

const FIELD_MARKER = /\*\*([^*\n]+?):\*\*/g;
const METADATA_FIELDS = new Set([
  "Tipo",
  "Archivo",
  "Archivos",
  "Deps",
  "RegDeps",
  "Target",
]);

function parseFields(raw: string): Record<string, string> {
  const fields: Record<string, string> = {};
  let currentKey: string | null = null;

  for (const line of raw.split(/\r?\n/)) {
    if (/^#{1,6}\s/.test(line.trim())) {
      currentKey = null;
      continue;
    }

    const markers = Array.from(line.matchAll(FIELD_MARKER));
    if (markers.length > 0 && line.trimStart().startsWith("- ")) {
      for (let i = 0; i < markers.length; i++) {
        const marker = markers[i];
        const key = marker[1].trim();
        const start = (marker.index ?? 0) + marker[0].length;
        const end = i + 1 < markers.length ? markers[i + 1].index ?? line.length : line.length;
        const value = line
          .slice(start, end)
          .trim()
          .replace(/\s*·\s*$/, "")
          .trim();
        fields[key] = value;
        currentKey = key;
      }
      continue;
    }

    if (currentKey && line.trim()) {
      const continuation = line.replace(/^\s{0,4}/, "");
      fields[currentKey] = fields[currentKey]
        ? `${fields[currentKey]}\n${continuation}`
        : continuation;
    }
  }

  return fields;
}

function extractBacktickValues(value: string): string[] {
  return Array.from(value.matchAll(/`([^`]+)`/g)).map((match) => match[1]);
}

function expandBraces(token: string): string[] {
  const match = /\{([^{}]+)\}/.exec(token);
  if (!match) return [token];
  const prefix = token.slice(0, match.index);
  const suffix = token.slice(match.index + match[0].length);
  return match[1]
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .flatMap((part) => expandBraces(`${prefix}${part}${suffix}`));
}

function parseContract(name: string, raw: string): ContractInfo {
  const fields = parseFields(raw);
  const type = extractBacktickValues(fields["Tipo"] ?? "")[0] ?? "registry:ui";
  const filesRaw = fields["Archivos"] ?? fields["Archivo"] ?? "";
  const files = extractBacktickValues(filesRaw).flatMap(expandBraces);
  const dependencies = extractBacktickValues(fields["Deps"] ?? "");
  const registryDependencies = extractBacktickValues(fields["RegDeps"] ?? "");
  const apiEntries = Object.entries(fields).filter(([key]) => /^API(?:\s|$)/.test(key));
  const api = apiEntries
    .map(([key, value]) => (key === "API" ? value : `**${key}:** ${value}`))
    .join("\n\n");
  const stateEntries = Object.entries(fields).filter(([key]) => /^Estados(?:\s|$)/.test(key));
  const states = stateEntries.length > 0
    ? stateEntries
        .map(([key, value]) => (key === "Estados" ? value : `**${key}:** ${value}`))
        .join("\n\n")
    : fields["A11y"] ?? "";
  const a11y = fields["A11y"] ?? fields["Estados & A11y"] ?? "";
  const slots = Array.from(
    new Set(Array.from(raw.matchAll(/data-slot="([^"]+)"/g)).map((match) => match[1]))
  );
  const checklist = Array.from(raw.matchAll(/^\s*-\s*\[\s*\]\s+(.+)$/gm)).map((match) =>
    match[1].trim()
  );

  return {
    name,
    type,
    files,
    dependencies,
    registryDependencies,
    surface: fields["Superficie"] ?? "",
    api,
    anatomy: fields["Anatomía"] ?? "",
    structure: fields["Estructura"] ?? "",
    rules: fields["Reglas"] ?? "",
    states,
    a11y,
    checklist,
    slots,
    // `raw` (el markdown completo) no se emite a propósito: es el mayor peso
    // del JSON y ya está renderizado en las secciones y en el MDX. Sin él
    // `contracts.json` baja ~5 kB gzip en todas las rutas.
    fields,
  };
}

interface RequiredContent {
  label: string;
  value: string;
}

function normalizeMarkdown(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function hasRawHtml(markdown: string): boolean {
  const withoutCode = markdown
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`[^`\n]*`/g, "");
  return /<\/?[A-Za-z][A-Za-z0-9-]*(?:\s[^<>]*)?\/?>/.test(withoutCode)
    || /<!--[\s\S]*?-->/.test(withoutCode);
}

function renderSection(heading: string, value: string): string {
  const content = value.trim();
  if (!content) return "";
  return `## ${heading}\n\n${content}\n`;
}

function collectRenderedSections(
  contract: ContractInfo,
  kind: "component" | "block",
  checklist: string[]
): string[] {
  const sections: string[] = [];

  const push = (heading: string, value: string) => {
    const content = value.trim();
    if (!content) return;
    sections.push(renderSection(heading, content));
  };

  if (kind === "component") {
    if (contract.fields["Superficie"]) push("Superficie", contract.fields["Superficie"]);
    if (contract.api) push("API", contract.api);
    if (contract.anatomy) push("Anatomía", contract.anatomy);
    if (contract.fields["Estados & A11y"]) {
      push("Estados & A11y", contract.fields["Estados & A11y"]);
    } else if (contract.fields["A11y"]) {
      push("A11y", contract.fields["A11y"]);
    } else if (contract.fields["Estados"]) {
      push("Estados", contract.fields["Estados"]);
    }
    if (contract.rules) push("Reglas", contract.rules);
  } else {
    if (contract.structure) push("Estructura", contract.structure);
    if (contract.api) push("API", contract.api);
    if (contract.rules) push("Reglas", contract.rules);
    if (contract.fields["Estados & A11y"]) {
      push("Estados & A11y", contract.fields["Estados & A11y"]);
    } else if (contract.fields["A11y"]) {
      push("A11y", contract.fields["A11y"]);
    } else if (contract.fields["Estados"]) {
      push("Estados", contract.fields["Estados"]);
    }
  }

  const canonicalKeys = new Set([
    ...METADATA_FIELDS,
    "Superficie",
    "API",
    "Anatomía",
    "Estados & A11y",
    "A11y",
    "Estados",
    "Reglas",
    "Estructura",
    "Checklist",
  ]);

  for (const [key, value] of Object.entries(contract.fields)) {
    if (canonicalKeys.has(key) || /^API(?:\s|$)/.test(key)) continue;
    push(key, value);
  }

  if (checklist.length > 0) {
    push("Checklist", checklist.map((item) => `- [ ] ${item}`).join("\n"));
  }

  return sections;
}

function assertCoverage(name: string, mdx: string, contract: ContractInfo) {
  const lines = mdx.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const headingMatch = /^##\s+(.+)$/.exec(lines[i]);
    if (!headingMatch) continue;
    let hasContent = false;
    for (let j = i + 1; j < lines.length; j++) {
      const next = lines[j].trim();
      if (!next) continue;
      if (/^#{1,6}\s/.test(next)) break;
      hasContent = true;
      break;
    }
    if (!hasContent) {
      throw new Error(`Empty section "## ${headingMatch[1]}" in generated MDX for ${name}`);
    }
  }

  const expected: RequiredContent[] = [];
  for (const [key, value] of Object.entries(contract.fields)) {
    if (METADATA_FIELDS.has(key) || key === "Checklist") continue;
    if (value.trim()) expected.push({ label: key, value });
  }
  if (contract.checklist.length > 0) {
    expected.push({
      label: "Checklist",
      value: contract.checklist.map((item) => `- [ ] ${item}`).join("\n"),
    });
  }

  const normalizedMdx = normalizeMarkdown(mdx);
  for (const { label, value } of expected) {
    const normalizedValue = normalizeMarkdown(value);
    if (normalizedValue && !normalizedMdx.includes(normalizedValue)) {
      throw new Error(`Contract field "${label}" was not rendered in MDX for ${name}`);
    }
  }

  if (/^\s*import\s/m.test(mdx) || /<Tabs\b/.test(mdx) || mdx.includes("registry.acme.dev")) {
    throw new Error(`Generated MDX for ${name} is not pure marked-compatible Markdown`);
  }
  if (hasRawHtml(mdx)) {
    throw new Error(`Generated MDX for ${name} contains raw HTML outside code spans/blocks`);
  }
}

function assertPageCoverage(
  kind: "components" | "blocks",
  groups: Array<{ label?: string; names: string[] }>,
  registryNames: string[]
) {
  const groupedNames = groups.flatMap((group) => group.names);
  const counts = new Map<string, number>();
  for (const name of groupedNames) counts.set(name, (counts.get(name) ?? 0) + 1);
  const duplicates = [...counts.entries()].filter(([, count]) => count > 1).map(([name]) => name);
  const missing = registryNames.filter((name) => !counts.has(name));
  const unknown = groupedNames.filter((name) => !registryNames.includes(name));
  if (duplicates.length || missing.length || unknown.length) {
    throw new Error(
      `${kind} meta coverage mismatch — missing: [${missing.join(", ")}], unknown: [${unknown.join(
        ", "
      )}], duplicates: [${duplicates.join(", ")}]`
    );
  }
}

function main() {
  console.log("🔄 sync-contracts\n");
  mkdirSync(GENERATED_DIR, { recursive: true });

  const files = readdirSync(CONTRACTS_DIR).filter((f) => f.endsWith(".md"));
  const contracts: Record<string, ContractInfo> = {};

  for (const file of files) {
    const name = file.replace(/\.md$/, "");
    const raw = readFileSync(join(CONTRACTS_DIR, file), "utf-8");
    contracts[name] = parseContract(name, raw);
  }

  writeFileSync(join(GENERATED_DIR, "contracts.json"), JSON.stringify(contracts, null, 2));
  console.log(`   contracts.json: ${Object.keys(contracts).length} contratos`);

  // ── Generar meta.json de componentes y bloques ──────────────────────────
  const regJson = JSON.parse(readFileSync(join(REGISTRY_DIR, "registry.json"), "utf-8"));
  const items = regJson.items as Array<{
    name: string;
    type: string;
    title?: string;
    description?: string;
    registryDependencies?: string[];
    dependencies?: string[];
    files: Array<{ path: string; target?: string; type: string }>;
  }>;

  const uiItems = items.filter((i) => i.type === "registry:ui");
  const blockItems = items.filter((i) => i.type === "registry:block");

  const componentGroups: Array<{ label: string; names: string[] }> = [
    {
      label: "Forms & Actions",
      names: [
        "button",
        "spinner",
        "input",
        "textarea",
        "label",
        "badge",
        "avatar",
        "skeleton",
        "separator",
        "checkbox",
        "switch",
        "kbd",
        "input-group",
        "form-field",
        "select",
        "combobox",
        "radio-group",
        "calendar",
        "form",
        "toggle",
        "toggle-group",
        "slider",
      ],
    },
    {
      label: "Overlays & Feedback",
      names: [
        "popover",
        "tooltip",
        "dialog",
        "alert-dialog",
        "dropdown-menu",
        "sheet",
        "sonner",
        "alert",
        "progress",
      ],
    },
    {
      label: "Data & Navigation",
      names: [
        "navigation-menu",
        "command",
        "accordion",
        "collapsible",
        "pagination",
        "scroll-area",
        "breadcrumb",
        "card",
        "empty",
        "error-state",
        "data-state",
        "table",
        "tabs",
        "page",
        "sidebar",
        "settings-layout",
      ],
    },
  ];
  assertPageCoverage("components", componentGroups, uiItems.map((item) => item.name));

  const compPages: string[] = [];
  for (const group of componentGroups) {
    compPages.push(`---${group.label}---`, ...group.names);
  }
  mkdirSync(join(DOCS_DIR, "content", "docs", "components"), { recursive: true });
  writeFileSync(
    join(DOCS_DIR, "content", "docs", "components", "meta.json"),
    JSON.stringify({ title: "Componentes", pages: compPages }, null, 2)
  );

  // Generar las 30 páginas MDX de componentes
  for (const item of uiItems) {
    const contract = contracts[item.name];
    const displayTitle = item.title ?? item.name;
    const sections = collectRenderedSections(contract, "component", contract?.checklist ?? []);
    const mdx = `---
title: ${displayTitle}
description: ${item.description ?? ""}
---

# ${displayTitle}

${item.description ?? ""}

## Instalación

\`\`\`bash
npx shadcn@latest add @acme/${item.name}
\`\`\`

${sections.join("\n")}`;
    assertCoverage(item.name, mdx, contract);
    writeFileSync(join(DOCS_DIR, "content", "docs", "components", `${item.name}.mdx`), mdx);
  }

  // ── Bloques ──────────────────────────────────────────────────────────────
  const blockOrder = [
    "shell",
    "dashboard",
    "crud",
    "master-detail",
    "three-column",
    "settings",
    "auth",
    "empty-first",
    "navbar",
    "header",
    "footer",
    "public-pages",
  ];
  assertPageCoverage(
    "blocks",
    [{ names: blockOrder }],
    blockItems.map((item) => item.name)
  );
  mkdirSync(join(DOCS_DIR, "content", "docs", "blocks"), { recursive: true });
  writeFileSync(
    join(DOCS_DIR, "content", "docs", "blocks", "meta.json"),
    JSON.stringify({ title: "Bloques", pages: blockOrder }, null, 2)
  );

  for (const name of blockOrder) {
    const item = blockItems.find((i) => i.name === name);
    const contract = contracts[name];
    const sections = collectRenderedSections(contract, "block", contract?.checklist ?? []);
    const blockTitle = item?.title ?? name;
    const mdx = `---
title: ${blockTitle}
description: ${item?.description ?? ""}
---

# ${blockTitle}

${item?.description ?? ""}

## Instalación

\`\`\`bash
npx shadcn@latest add @acme/${name}
\`\`\`

${sections.join("\n")}`;
    assertCoverage(name, mdx, contract);
    writeFileSync(join(DOCS_DIR, "content", "docs", "blocks", `${name}.mdx`), mdx);
  }

  // ── Catálogo canónico de navegación (Stitch Group A) ────────────────────
  const uiMetaByName = new Map(uiItems.map((item) => [item.name, item]));
  const blockMetaByName = new Map(blockItems.map((item) => [item.name, item]));
  const componentSectionMeta: Record<string, { id: string; group: string }> = {
    "Forms & Actions": { id: "forms-actions", group: "components" },
    "Overlays & Feedback": { id: "overlays-feedback", group: "components" },
    "Data & Navigation": { id: "data-navigation", group: "components" },
  };

  const kitchenSinks = [
    { name: "foundations", title: "Foundations" },
    { name: "forms-actions", title: "Forms & Actions" },
    { name: "overlays", title: "Overlays & Feedback" },
    { name: "data-navigation", title: "Data & Navigation" },
  ];

  const catalogSections = [
    {
      id: "getting-started",
      label: "Getting Started",
      group: "foundations",
      items: [
        { name: "getting-started", title: "Getting started", href: "/docs/getting-started" },
        { name: "agents", title: "Empezar con agentes", href: "/docs/agents" },
        { name: "installation", title: "Instalación", href: "/docs/installation" },
        { name: "architecture", title: "Arquitectura", href: "/docs/architecture" },
      ],
    },
    {
      id: "agents",
      label: "Agentes",
      group: "agents",
      items: [
        { name: "agents-guides", title: "Guías por escenario", href: "/docs/agents/guides" },
        ...AGENT_SCENARIOS.map((scenario) => ({
          name: `agents-${scenario.id}`,
          title: scenario.title,
          href: `/docs/agents/guides/${scenario.id}`,
        })),
        { name: "agents-prompts", title: "Prompts y reglas", href: "/docs/agents/prompts" },
      ],
    },
    {
      id: "foundations",
      label: "Foundations & Tokens",
      group: "foundations",
      items: [
        { name: "tokens", title: "Tokens", href: "/docs/tokens" },
        { name: "theming", title: "Theming", href: "/docs/theming" },
        { name: "surfaces", title: "Superficies", href: "/docs/surfaces" },
        { name: "states", title: "Estados", href: "/docs/states" },
        { name: "rules", title: "Reglas", href: "/docs/rules" },
      ],
    },
    ...componentGroups.map((group) => {
      const meta = componentSectionMeta[group.label];
      if (!meta) {
        throw new Error(`Missing catalog metadata for component group "${group.label}"`);
      }
      return {
        id: meta.id,
        label: group.label,
        group: meta.group,
        items: group.names.map((name) => {
          const item = uiMetaByName.get(name);
          return {
            name,
            title: item?.title ?? name,
            description: item?.description ?? "",
            href: `/docs/components/${name}`,
            registryDependencies: item?.registryDependencies ?? [],
          };
        }),
      };
    }),
    {
      id: "blocks",
      label: "Bloques SaaS",
      group: "blocks",
      items: blockOrder.map((name) => {
        const item = blockMetaByName.get(name);
        return {
          name,
          title: item?.title ?? name,
          description: item?.description ?? "",
          href: `/docs/blocks/${name}/docs`,
          registryDependencies: item?.registryDependencies ?? [],
        };
      }),
    },
    {
      id: "kitchen-sinks",
      label: "Kitchen Sinks",
      group: "kitchen-sink",
      items: kitchenSinks.map(({ name, title }) => ({
        name,
        title,
        href: `/docs/kitchen-sink/${name}`,
      })),
    },
  ].map((section) => ({ ...section, count: section.items.length }));

  const catalog = {
    version: 1,
    totals: {
      items: items.length,
      ui: uiItems.length,
      blocks: blockItems.length,
    },
    sections: catalogSections,
    ecosystem: [
      { name: "data-table", title: "Receta: data-table avanzada", href: "/docs/guides/data-table" },
      { name: "i18n", title: "Guía: copy e i18n", href: "/docs/guides/i18n" },
      { name: "distribution", title: "Distribución", href: "/docs/distribution" },
      { name: "migration", title: "Migración", href: "/docs/migration" },
      { name: "changelog", title: "Changelog", href: "/docs/changelog" },
    ],
  };
  writeFileSync(join(GENERATED_DIR, "catalog.json"), JSON.stringify(catalog, null, 2));
  console.log(
    `   catalog.json: ${catalogSections.length} secciones (${catalogSections
      .map((s) => `${s.label}: ${s.count}`)
      .join(", ")})`
  );

  console.log(`   MDX: ${uiItems.length} componentes + ${blockOrder.length} bloques`);
  console.log("\n✓ sync-contracts completado");
}

main();
