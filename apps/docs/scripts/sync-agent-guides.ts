import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { AGENT_SCENARIOS, renderAgentPrompt } from "../lib/agent-scenarios";

const DOCS_DIR = resolve(import.meta.dirname, "..");
const AGENTS_DIR = join(DOCS_DIR, "content", "docs", "agents");
const GUIDES_DIR = join(AGENTS_DIR, "guides");

function mdxSafe(text: string): string {
  return text
    .replaceAll("{pageName}", "[NOMBRE DE LA PÁGINA]")
    .replaceAll("{", "&#123;")
    .replaceAll("}", "&#125;");
}

function bullets(items: string[]): string {
  return items.map((item) => `- ${mdxSafe(item)}`).join("\n");
}

function checklist(items: string[]): string {
  return items.map((item) => `- [ ] ${mdxSafe(item)}`).join("\n");
}

function guideMdx(scenario: (typeof AGENT_SCENARIOS)[number]): string {
  const prompt = renderAgentPrompt(scenario, { registryUrl: "https://ui.acme.dev" });
  return `---
title: ${JSON.stringify(scenario.title)}
description: ${JSON.stringify(scenario.summary)}
---

# ${scenario.title}

${mdxSafe(scenario.summary)}

## Objetivo

${mdxSafe(scenario.goal)}

## Cuándo usarlo

${bullets(scenario.whenToUse)}

## Instalación

\`\`\`bash
${scenario.install.join("\n")}
\`\`\`

## Antes de construir

${bullets(scenario.reads)}

## Bloques y componentes

- **Bloques:** ${scenario.blocks.map((item) => `\`${item}\``).join(", ")}
- **Componentes:** ${scenario.components.map((item) => `\`${item}\``).join(", ")}

## Especificación

${bullets(scenario.sections)}

## Reglas ACME

${bullets(scenario.rules)}

## Criterios de aceptación

${checklist(scenario.acceptance)}

## Pitfalls

${bullets(scenario.pitfalls)}

## Prompt copiable

Copia el prompt desde [\`/agent/prompts/${scenario.id}.md\`](/agent/prompts/${scenario.id}.md) o directamente de aquí:

\`\`\`markdown
${prompt}
\`\`\`
`;
}

function guidesIndexMdx(): string {
  const scenarioCards = AGENT_SCENARIOS.map(
    (scenario) =>
      `- **[${scenario.title}](/docs/agents/guides/${scenario.id})** — ${mdxSafe(scenario.summary)} · [Prompt](/agent/prompts/${scenario.id}.md)`
  ).join("\n");

  return `---
title: "Guías por escenario"
description: "Índice de guías realistas para construir páginas y flujos con ACME-UI usando agentes."
---

# Guías por escenario

Guías orientadas a **objetivos de producto** (no a un framework concreto). Cada
guía explica qué instalar, qué leer antes de construir, cómo estructurar la
pantalla, qué reglas de ACME-UI respetar y cómo verificar el resultado. El
usuario copia el prompt y se lo entrega a su agente; ACME-UI no ejecuta prompts.

## Empezar

1. Lee [Empezar con agentes](/docs/agents) y \`/llms.txt\`.
2. Copia las reglas de \`/agent/agent-rules.md\` en tu proyecto (o pásalas como
   contexto a tu agente).
3. Elige un escenario de abajo, lee su guía y copia su prompt.
4. Valida en tu app (\`typecheck\`, \`build\`, teclado/foco, responsive, axe).

## Escenarios

${scenarioCards}

## Reglas y prompts

- [Prompts y reglas](/docs/agents/prompts) — plantillas, endpoints y cómo
  pasarlos a tu agente.
- [Receta data-table](/docs/guides/data-table) · [Guía de copy e i18n](/docs/guides/i18n).
- [Adopción](/docs/adoption) — pinning, registry, tema único y frontera
  consumidor.
`;
}

mkdirSync(GUIDES_DIR, { recursive: true });
for (const scenario of AGENT_SCENARIOS) {
  writeFileSync(join(GUIDES_DIR, `${scenario.id}.mdx`), guideMdx(scenario));
}
writeFileSync(join(AGENTS_DIR, "guides.mdx"), guidesIndexMdx());
console.log(`   agent-guides: ${AGENT_SCENARIOS.length} guías + índice generados`);
console.log("\n✓ sync-agent-guides completado");
