import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { join } from "path";

import { AGENT_SCENARIOS } from "../lib/agent-scenarios";

const ROOT = join(import.meta.dirname, "..", "..", "..");
const DOCS_DIR = join(ROOT, "apps", "docs");
const GENERATED_DIR = join(DOCS_DIR, "lib", "generated");
const REGISTRY_PLACEHOLDER = "__REGISTRY_URL__";

type RegistryItem = {
  name: string;
  type: string;
  title?: string;
  description?: string;
  dependencies?: string[];
  registryDependencies?: string[];
};

type Rule = { id: string; description: string };

const registry = JSON.parse(
  readFileSync(join(ROOT, "packages", "registry", "registry.json"), "utf-8")
) as { items: RegistryItem[] };
const rules = JSON.parse(
  readFileSync(join(GENERATED_DIR, "rules.json"), "utf-8")
) as { count: number; rules: Rule[] };
const tokens = JSON.parse(
  readFileSync(join(GENERATED_DIR, "tokens.json"), "utf-8")
) as { light: Record<string, string>; dark: Record<string, string> };
const contracts = JSON.parse(
  readFileSync(join(GENERATED_DIR, "contracts.json"), "utf-8")
) as Record<string, unknown>;
const globalsCss = readFileSync(join(ROOT, "packages", "tokens", "globals.css"), "utf-8");

const items = registry.items;
const ui = items.filter((item) => item.type === "registry:ui");
const blocks = items.filter((item) => item.type === "registry:block");
const themes = items.filter((item) => item.type === "registry:theme");
const libs = items.filter((item) => item.type === "registry:lib");

function cleanRuleDescription(description: string): string {
  return description
    .replace(/^\*\*R\d+:\*\*\s*/, "")
    .replace(/\s+/g, " ")
    .trim();
}

const sortedRules = [...rules.rules].sort(
  (a, b) => Number.parseInt(a.id.slice(1), 10) - Number.parseInt(b.id.slice(1), 10)
);

const zTiers = Array.from(globalsCss.matchAll(/--z-([a-z-]+):\s*([^;]+);/g)).map(
  (match) => `--z-${match[1]} ${match[2].trim()}`
);
const radius = tokens.light.radius ?? "0.625rem";
const coreTokens = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "primary-hover",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "destructive-foreground",
  "success",
  "success-foreground",
  "warning",
  "warning-foreground",
  "info",
  "info-foreground",
  "border",
  "input",
  "ring",
  "scrim",
  "sidebar",
  "sidebar-foreground",
].filter((token) => Object.prototype.hasOwnProperty.call(tokens.light, token));

function docsHref(item: RegistryItem): string {
  if (item.type === "registry:ui") return `/docs/components/${item.name}`;
  if (item.type === "registry:block") return `/docs/blocks/${item.name}/docs`;
  if (item.name === "theme-base") return "/docs/theming";
  return "/docs/architecture";
}

function itemLine(item: RegistryItem): string {
  const title = item.title ?? item.name;
  const description = item.description ? ` — ${item.description}` : "";
  return `- **${title}** (\`${item.name}\`)${description} — \`${REGISTRY_PLACEHOLDER}/r/${item.name}.json\` · \`${docsHref(item)}\``;
}

const lines: string[] = [
  "# ACME-UI",
  "",
  "> Design system specification + shadcn-compatible registry. Tokens semánticos (R1–R36), primitivas accesibles y bloques SaaS consumer-owned; tu aplicación conserva router, estado, sesión y datos.",
  "",
  `Registry base URL: ${REGISTRY_PLACEHOLDER}`,
  "",
  "## Descubrimiento",
  "",
  "Endpoints canónicos (sin secretos):",
  "",
  `- Registry base: \`${REGISTRY_PLACEHOLDER}\``,
  `- Índice enriquecido: \`${REGISTRY_PLACEHOLDER}/r/index.json\``,
  `- Contratos (${Object.keys(contracts).length}): \`${REGISTRY_PLACEHOLDER}/r/contracts.json\``,
  `- Tokens light/dark: \`${REGISTRY_PLACEHOLDER}/r/tokens.json\``,
  `- Reglas SPEC: \`${REGISTRY_PLACEHOLDER}/r/rules.json\``,
  "- Documentación: `/docs/getting-started`, `/docs/adoption`, `/docs/architecture`, `/docs/theming`, `/docs/tokens`, `/docs/rules`, `/docs/distribution`",
  "",
  "## Instalación",
  "",
  "```bash",
  "npx shadcn@latest init",
  `npx shadcn@latest add ${REGISTRY_PLACEHOLDER}/r/theme-base.json`,
  "npx shadcn@latest add @acme/button",
  "```",
  "",
  "Instala solo los componentes/bloques necesarios. Las `registryDependencies` están namespaced (`@acme/<name>`) y se resuelven solas; personaliza con tokens, `className` y wrappers propios sin editar los archivos del componente (R34).",
  "",
  `## Catálogo (${items.length} items: ${ui.length} UI · ${blocks.length} bloques · ${themes.length} theme · ${libs.length} lib)`,
  "",
  `### Componentes UI (${ui.length})`,
  "",
  ...ui.map(itemLine),
  "",
  `### Bloques SaaS (${blocks.length})`,
  "",
  ...blocks.map(itemLine),
  "",
  "### Tema y utilidades",
  "",
  ...[...themes, ...libs].map(itemLine),
  "",
  `## Reglas de SPEC.md (${rules.count})`,
  "",
  "Reglas inviolables del sistema; el detalle completo está en `SPEC.md` y `/r/rules.json`.",
  "",
  ...sortedRules.map((rule) => `- **${rule.id}** — ${cleanRuleDescription(rule.description)}`),
  "",
  "## Tokens semánticos",
  "",
  `Fuente de verdad: \`packages/tokens/globals.css\` y \`/r/tokens.json\` (${Object.keys(tokens.light).length} tokens light · ${Object.keys(tokens.dark).length} dark).`,
  "",
  "- **R1:** componentes consumen solo tokens semánticos (`bg-card`, `text-foreground`, `border-border`, …); nunca primitivas (`--neutral-*`, `--blue-*`) ni hex.",
  "- **R2:** cada token de superficie tiene su par `-foreground`.",
  "- **R3:** `.dark` remapea los mismos nombres; el componente nunca conoce el tema.",
  "- **R5:** contraste mínimo `fg/bg ≥ 15:1`, `muted ≥ 4.5:1`, `primary ≥ 4.5:1`.",
  `- **Radios:** base \`--radius: ${radius}\`; derivados \`xs/sm/md/lg/xl\` viven en \`@theme inline\`.`,
  `- **Z-tiers:** ${zTiers.join(" · ")}.`,
  `- **Tokens núcleo presentes:** ${coreTokens.map((token) => `\`--${token}\``).join(", ")}.`,
  "",
  "## Superficies, elevación y foco",
  "",
  "- **Niveles (R13–R15):** 0 Canvas (`bg-background`) · 1 Contenido (`bg-card border shadow-sm`) · 2 Flotante (`bg-popover border shadow-md` + `z-(--z-popover)`) · 3 Overlay (`z-(--z-overlay)`/`z-(--z-modal)` + scrim `bg-scrim`).",
  "- **Sombras:** tokens `shadow-sm` / `shadow-md` / `shadow-lg` / `shadow-xl`; en dark se densifican y los bordes usan alpha (R14).",
  "- **Foco:** anillo semántico `ring-ring`; `cn()` al final para que `className` del consumidor gane (R7).",
  "- **Movimiento:** animaciones por `data-state`; `motion-reduce` desactiva transiciones.",
  "",
  "## Máquina de estados (R19)",
  "",
  "Orden obligatorio: `pending > error > empty > success`.",
  "",
  "- **pending:** `Skeleton` que replica la geometría; `Button loading` + `aria-busy` en acciones.",
  "- **error:** `ErrorState` con retry obligatorio y mensaje claro; nunca ocultar el fallo.",
  "- **empty:** `Empty` con CTA adecuado (`crear` ≠ `not-found` ≠ `empty-por-filtros`).",
  "- **success:** `DataState`/contenido real; sin estados de éxito simulados.",
  "",
  "## Plantillas para agentes",
  "",
  "- `/agent/agent-rules.md` — reglas canónicas para copiar como `CLAUDE.md`, `.cursorrules` o `.windsurfrules`.",
  "- `/agent/prompts/build-page.md` — prompt maestro paramétrico (`[NOMBRE DE LA PÁGINA]`) con descubrir → instalar → construir.",
  "- `/agent/prompts/discover-tokens.md` — checklist de descubrimiento de tokens.",
  "- `/agent/prompts/theme.md` — plantilla de tema custom compatible con el contrato.",
  "",
  "## Guías por escenario para agentes",
  "",
  "- `/docs/agents` — punto de entrada (Empezar con agentes).",
  "- `/docs/agents/guides` — índice de guías por objetivo de producto.",
  ...AGENT_SCENARIOS.map(
    (scenario) =>
      `- \`/docs/agents/guides/${scenario.id}\` — ${scenario.title}: ${scenario.summary} · prompt \`/agent/prompts/${scenario.id}.md\``
  ),
  "- `/docs/guides/data-table` — receta avanzada de tabla con estados, filtros, selección y paginación.",
  "- `/docs/guides/i18n` — guía de copy/i18n y frontera consumidor.",
  "",
  "## Flujo recomendado para agentes",
  "",
  "1. Lee este `/llms.txt`, consulta `/r/index.json` y elige solo componentes/bloques necesarios.",
  "2. Lee el contrato del item en `/r/contracts.json` y su documentación (`/docs/...`) antes de construir.",
  "3. Instala con `shadcn add` (namespaced `@acme/<name>` o URL del registry) y no copies/edites componentes upstream.",
  "4. Construye la página con tokens semánticos, estados R19 completos, a11y por contrato y datos/acciones reales del consumidor.",
  "5. Valida con los gates de tu app y revisa `/r/rules.json` / `SPEC.md` ante dudas.",
  "",
];

const template = lines.join("\n");
mkdirSync(GENERATED_DIR, { recursive: true });
writeFileSync(join(GENERATED_DIR, "llms.json"), `${JSON.stringify({ template }, null, 2)}\n`);
console.log(`   llms.txt template: ${items.length} items, ${sortedRules.length} rules, ${coreTokens.length} core tokens`);
console.log("\n✓ sync-llms completado");
