import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { join } from "path";

const ROOT = join(import.meta.dirname, "..", "..", "..");
const DOCS_DIR = join(ROOT, "apps", "docs");
const GENERATED_DIR = join(DOCS_DIR, "lib", "generated");
const REGISTRY_PLACEHOLDER = "__REGISTRY_URL__";

type RegistryItem = {
  name: string;
  type: string;
  title?: string;
  description?: string;
};

const registry = JSON.parse(
  readFileSync(join(ROOT, "packages", "registry", "registry.json"), "utf-8")
) as { items: RegistryItem[] };
const tokens = JSON.parse(
  readFileSync(join(GENERATED_DIR, "tokens.json"), "utf-8")
) as { light: Record<string, string>; dark: Record<string, string> };
const globalsCss = readFileSync(join(ROOT, "packages", "tokens", "globals.css"), "utf-8");

const items = registry.items;
const ui = items.filter((item) => item.type === "registry:ui");
const blocks = items.filter((item) => item.type === "registry:block");
const zTiers = Array.from(globalsCss.matchAll(/--z-([a-z-]+):\s*([^;]+);/g)).map(
  (match) => `\`--z-${match[1]} ${match[2].trim()}\``
);
const radius = tokens.light.radius ?? "0.625rem";

const rulesLines = [
  "# Reglas para agentes consumidores de ACME-UI",
  "",
  "> Copia este contenido como `CLAUDE.md`, `.cursorrules` o `.windsurfrules` en tu proyecto consumidor. Describe cómo descubrir, instalar y construir con ACME-UI sin acoplarte a su repo.",
  "",
  "## Descubrimiento",
  "",
  `- Registry base: \`${REGISTRY_PLACEHOLDER}\` (configurable con \`NEXT_PUBLIC_REGISTRY_URL\`; fallback \`https://ui.acme.dev\`).`,
  `- Contexto plano: \`${REGISTRY_PLACEHOLDER}/llms.txt\` (o \`/llms.txt\` en el sitio de docs).`,
  `- Catálogo completo: \`${REGISTRY_PLACEHOLDER}/r/index.json\`.`,
  `- Contratos: \`${REGISTRY_PLACEHOLDER}/r/contracts.json\`.`,
  `- Tokens: \`${REGISTRY_PLACEHOLDER}/r/tokens.json\`.`,
  `- Reglas: \`${REGISTRY_PLACEHOLDER}/r/rules.json\`.`,
  "- Antes de crear algo, comprueba si ya existe un componente o bloque ACME-UI; no inventes duplicados ni copies código upstream sin instalarlo.",
  "",
  "## Instalación",
  "",
  "```bash",
  "npx shadcn@latest init",
  `npx shadcn@latest add ${REGISTRY_PLACEHOLDER}/r/theme-base.json`,
  "npx shadcn@latest add @acme/button",
  "```",
  "",
  "Instala solo los componentes/bloques necesarios; las `registryDependencies` están namespaced (`@acme/<name>`) y se resuelven solas. Personaliza con tokens, `className` y wrappers propios (R34); no edites los archivos de componentes.",
  "",
  "## Tokens semánticos (R1–R7)",
  "",
  "- Consume solo tokens semánticos: `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, `text-primary-foreground`, `bg-accent`, `ring-ring`, `bg-scrim`.",
  "- Prohibido en componentes: primitivas (`--neutral-*`, `--blue-*`, …), hex/rgb hardcodeados o colores Tailwind crudos (`bg-slate-900`).",
  "- Cada superficie tiene su par `-foreground` (R2); `.dark` remapea los mismos nombres (R3).",
  "- Contraste R5: `fg/bg ≥ 15:1`, `muted ≥ 4.5:1`, `primary ≥ 4.5:1`; `--primary-hover` calibrado para hover.",
  "- Radios derivados de `--radius: ${radius}` (`xs/sm/md/lg/xl` en `@theme inline`).",
  "- `cn()` siempre al final para que `className` del consumidor gane (R7).",
  "- Tokens light/dark disponibles en `/r/tokens.json`; contrato completo en `/docs/tokens` y `/docs/theming`.",
  "",
  "## Elevación, superficies y z-index (R13–R15, R17)",
  "",
  "- **Nivel 0 Canvas:** `bg-background`; sin borde/sombra.",
  "- **Nivel 1 Contenido:** `bg-card border border-border shadow-sm` (Card, Table, Alert).",
  "- **Nivel 2 Flotante:** `bg-popover border border-border shadow-md` + `z-(--z-popover)` (Popover, Dropdown, Select).",
  "- **Nivel 3 Overlay:** `z-(--z-overlay)` + `z-(--z-modal)` + scrim desde token `bg-scrim` (nunca `bg-black` fijo); panel `bg-card shadow-lg`.",
  `- Z-tiers del sistema: ${zTiers.join(" · ")}. No inventes valores de z fuera de los tiers.`,
  "- En dark la profundidad usa luminosidad + bordes alpha; en light sombras (`shadow-sm/md/lg/xl`).",
  "",
  "## Máquina de estados obligatoria (R19–R25)",
  "",
  "Orden: `pending > error > empty > success`.",
  "",
  "- **pending:** `Skeleton` replicando la geometría final; en acciones `Button loading` + `aria-busy`.",
  "- **error:** `ErrorState` con retry obligatorio y mensaje honesto; no ocultar fallos.",
  "- **empty:** `Empty` con CTA adecuado (`crear` ≠ `not-found` ≠ `empty-por-filtros`).",
  "- **success:** `DataState`/contenido real; prohibido simular éxito sin respuesta del consumidor.",
  "",
  "## Bloques arquitectónicos disponibles",
  "",
  ...blocks.map((block) => {
    const title = block.title ?? block.name;
    const description = block.description ? ` — ${block.description}` : "";
    return `- **${title}** (\`${block.name}\`)${description} — docs: \`/docs/blocks/${block.name}/docs\`.`;
  }),
  "",
  "## Componentes UI disponibles",
  "",
  ui.map((item) => `\`${item.name}\``).join(", "),
  "",
  "Consulta contratos/API y estados de cada uno en `/r/contracts.json` y su página `/docs/components/<name>`.",
  "",
  "## Construcción y verificación",
  "",
  "- La app consumidora posee router, estado, sesión, API, validación de servidor, datos y textos legales; ACME-UI aporta estructura, primitivas y estados.",
  "- Respeta accesibilidad por contrato: foco visible, teclado, ARIA, `data-slot` estables y estados anunciados.",
  "- No hay acciones muertas: un control visible debe hacer algo observable o no renderizarse.",
  "- Antes de entregar, ejecuta los gates de tu app (typecheck, lint/tests, a11y, build) y revisa `SPEC.md`/`/r/rules.json`.",
  "",
];

const pagePromptLines = [
  "# Prompt maestro: construir una página con ACME-UI",
  "",
  "Parámetros:",
  "",
  "- **Página:** `[NOMBRE DE LA PÁGINA]`",
  "- **Objetivo:** `[OBJETIVO DE NEGOCIO]`",
  "- **Ruta:** `[RUTA]`",
  "- **Datos/entidades:** `[ENTIDADES Y CAMPOS]`",
  "",
  "## Paso 1 — Descubrimiento",
  "",
  `1. Lee \`${REGISTRY_PLACEHOLDER}/llms.txt\` y consulta \`${REGISTRY_PLACEHOLDER}/r/index.json\` y \`${REGISTRY_PLACEHOLDER}/r/contracts.json\`.`,
  "2. Identifica el arquetipo/bloque adecuado y los componentes UI necesarios; lee el contrato de cada uno.",
  "3. Si falta una pieza, compón con primitivas existentes antes de inventar un componente nuevo; no dupliques lo que ACME-UI ya ofrece.",
  "",
  "Bloques disponibles:",
  "",
  ...blocks.map((block) => {
    const title = block.title ?? block.name;
    const description = block.description ? ` — ${block.description}` : "";
    return `- **${title}** (\`${block.name}\`)${description} — \`/docs/blocks/${block.name}/docs\`.`;
  }),
  "",
  "## Paso 2 — Instalación",
  "",
  "Instala solo lo necesario con el comando canónico:",
  "",
  "```bash",
  "npx shadcn@latest init",
  `npx shadcn@latest add ${REGISTRY_PLACEHOLDER}/r/theme-base.json`,
  "npx shadcn@latest add @acme/<componente-o-bloque>",
  "```",
  "",
  "Las dependencias del registry (`@acme/*`) se resuelven solas. No edites los archivos instalados; personaliza con tokens, `className` y wrappers.",
  "",
  "## Paso 3 — Construcción",
  "",
  "- Usa Next.js App Router (o el router del consumidor) y monta el bloque/shell como layout de la página.",
  "- Respeta tokens semánticos R1–R7, elevación/z-tiers R13–R15 y la máquina de estados R19 completa (`pending > error > empty > success`).",
  "- Incluye interacción real con primitivas ACME (`DropdownMenu`, `Dialog`, `Sheet`, `Tabs`, etc.), estados vacío/error/loading y datos de ejemplo realistas.",
  "- Mantén a11y: foco visible, teclado, ARIA, labels, contraste R5, responsive y `data-slot` estables.",
  "- No inventes métricas, éxito ni integraciones: lo desconocido se muestra vacío/desconocido; el consumidor posee API, sesión, router y lógica de dominio.",
  "- Entrega la página funcionando, con los gates del repo consumidor ejecutados.",
  "",
  "## Ejemplo breve",
  "",
  "**Gestión de Facturas y Pagos:** usa el bloque `shell` como marco, una página `crud` o `DataState` + `Table` para facturas, `DropdownMenu`/`Dialog` para acciones y estados `Skeleton`/`ErrorState`/`Empty`/contenido; instala solo las piezas usadas y conecta los datos/acciones reales del consumidor.",
  "",
  "## Checklist de entrega",
  "",
  "- [ ] Catálogo y contratos consultados antes de instalar.",
  "- [ ] Solo componentes/bloques necesarios instalados desde el registry.",
  "- [ ] Tokens semánticos, sin primitivas/hex/Tailwind crudo en componentes.",
  "- [ ] Estados R19 completos y acciones sin handlers muertos.",
  "- [ ] A11y verificada y gates del consumidor en verde.",
  "",
];

mkdirSync(GENERATED_DIR, { recursive: true });
writeFileSync(
  join(GENERATED_DIR, "agent-templates.json"),
  `${JSON.stringify(
    { rules: rulesLines.join("\n"), buildPage: pagePromptLines.join("\n") },
    null,
    2
  )}\n`
);
console.log(
  `   agent-templates: rules (${blocks.length} bloques, ${ui.length} UI) + build-page prompt`
);
console.log("\n✓ sync-agent-templates completado");
