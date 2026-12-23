import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from "fs";
import { join } from "path";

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
  slots: string[];
  states: string;
  checklist: string[];
  raw: string;
}

function parseContract(name: string, raw: string): ContractInfo {
  const get = (regex: RegExp) => raw.match(regex)?.[1]?.trim() ?? "";
  const type = get(/\*\*Tipo:\*\*\s*`([^`]+)`/) || "registry:ui";
  const filesRaw = get(/\*\*Archivos?:\*\*\s*(.+)/);
  const files = Array.from(filesRaw.matchAll(/`([^`]+)`/g)).map((m) => m[1]);
  const depsRaw = raw.match(/\*\*Deps:\*\*\s*([^\n]+)/)?.[1] ?? "";
  const deps = Array.from(depsRaw.matchAll(/`([^`]+)`/g)).map((m) => m[1]);
  const regDepsRaw = raw.match(/\*\*RegDeps:\*\*\s*([^\n]+)/)?.[1] ?? "";
  const registryDependencies = Array.from(regDepsRaw.matchAll(/`([^`]+)`/g)).map((m) => m[1]);
  const surface = get(/\*\*Superficie:\*\*\s*(.+)/);
  const api = get(/\*\*API:\*\*\s*(.+)/);
  const anatomy = get(/\*\*Anatomía:\*\*\s*(.+)/);
  const states = get(/\*\*Estados[^:]*:\*\*\s*(.+)/);
  const slots = Array.from(new Set(Array.from(raw.matchAll(/data-slot="([^"]+)"/g)).map((m) => m[1])));
  const checklist = Array.from(raw.matchAll(/- \[ \] (.+)/g)).map((m) => m[1].trim());

  return {
    name,
    type,
    files,
    dependencies: deps,
    registryDependencies,
    surface,
    api,
    anatomy,
    slots,
    states,
    checklist,
    raw,
  };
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

  writeFileSync(
    join(GENERATED_DIR, "contracts.json"),
    JSON.stringify(contracts, null, 2)
  );
  console.log(`   contracts.json: ${Object.keys(contracts).length} contratos`);

  // ── Generar meta.json de componentes y bloques ──────────────────────────
  const regJson = JSON.parse(readFileSync(join(REGISTRY_DIR, "registry.json"), "utf-8"));
  const items = regJson.items as Array<{ name: string; type: string; title?: string; description?: string; registryDependencies?: string[]; dependencies?: string[]; files: Array<{ path: string; target?: string; type: string }> }>;

  const uiItems = items.filter((i) => i.type === "registry:ui");
  const blockItems = items.filter((i) => i.type === "registry:block");

  const componentGroups: Array<{ label: string; names: string[] }> = [
    { label: "Primitivas", names: ["spinner", "button", "badge", "kbd", "separator", "skeleton", "avatar"] },
    { label: "Formularios", names: ["input", "textarea", "label", "checkbox", "switch", "select", "form-field"] },
    { label: "Superficies", names: ["card", "popover", "tooltip", "dialog", "alert-dialog", "sheet", "dropdown-menu", "tabs"] },
    { label: "Estados & Feedback", names: ["empty", "error-state", "data-state", "sonner"] },
    { label: "Navegación & Layout", names: ["table", "breadcrumb", "page", "sidebar"] },
  ];

  const compPages: string[] = ["---Primitivas---"];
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
    const mdx = `---
title: ${item.name}
description: ${item.description ?? ""}
---

# ${item.name}

${item.description ?? ""}

## Instalación

\`\`\`bash
npx shadcn@latest add @acme/${item.name}
\`\`\`

## API

${contract?.api ?? "Ver contrato en `packages/registry/contracts/" + item.name + ".md`."}

## Anatomía

${contract?.anatomy ?? "Consulta el contrato y los data-slots listados abajo."}

## Estados

${contract?.states ?? "Estados declarativos vía atributos ARIA y data-*."}
`;
    writeFileSync(
      join(DOCS_DIR, "content", "docs", "components", `${item.name}.mdx`),
      mdx
    );
  }

  // ── Bloques ──────────────────────────────────────────────────────────────
  const blockOrder = ["shell", "crud", "empty-first", "dashboard", "master-detail", "three-column", "settings", "auth"];
  mkdirSync(join(DOCS_DIR, "content", "docs", "blocks"), { recursive: true });
  writeFileSync(
    join(DOCS_DIR, "content", "docs", "blocks", "meta.json"),
    JSON.stringify({ title: "Bloques", pages: blockOrder }, null, 2)
  );

  for (const name of blockOrder) {
    const item = blockItems.find((i) => i.name === name);
    const contract = contracts[name];
    const mdx = `---
title: ${name}
description: ${item?.description ?? ""}
---

# ${name}

${item?.description ?? ""}

## Instalación

\`\`\`bash
npx shadcn@latest add @acme/${name}
\`\`\`

## Estructura

${contract?.anatomy ?? ""}

## Reglas

${contract?.states ?? ""}
`;
    writeFileSync(join(DOCS_DIR, "content", "docs", "blocks", `${name}.mdx`), mdx);
  }

  console.log(`   MDX: ${uiItems.length} componentes + ${blockOrder.length} bloques`);
  console.log("\n✓ sync-contracts completado");
}

main();
