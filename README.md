# ACME-UI

Design system specification + registry. Compatible con shadcn registry v1.

## Quick Start

```bash
git clone https://github.com/jtanori/acme-ui.git
cd acme-ui
pnpm install
pnpm dev
```

- Docs: http://localhost:3000
- Registry: http://localhost:3000/r/index.json

## Desarrollo

```bash
pnpm dev              # docs + hot reload
pnpm dev:registry     # registry en :3001 (para test cross-proyecto)
pnpm registry:serve   # snapshot inmutable del registry en :3100 (sin pnpm dev)
pnpm check:blocks-types # typecheck dedicado de packages/registry/blocks
pnpm check:tokens     # guardrail estricto de clases arbitrarias / grid 4px
pnpm verify           # gate único de aceptación (mismos pasos que CI)
pnpm test:consumer    # fixture Vite/React: instala registry local, typecheck y build
pnpm build            # build registry + docs
```

`pnpm verify` (`scripts/verify.sh`) es la única definición del gate: sincroniza
los artefactos consumer-zero, corre typecheck, valida el registry, verifica
contraste (R5), construye la documentación y ejecuta la auditoría del sistema.
CI ejecuta exactamente el mismo comando en el job `verify`.

## Estructura

- `packages/registry/` — componentes, blocks, contracts, registry.json
- `packages/tokens/` — globals.css (fuente de verdad visual)
- `apps/docs/` — sitio de documentación + registry host
- `SPEC.md` — especificación completa (reglas R1–R36)

## Distribución

```bash
npx shadcn@latest add https://ui.acme.dev/r/button.json
```

Endpoints machine-readable: `/llms.txt` (contexto para agentes),
`/r/index.json` (metadatos enriquecidos), `/r/contracts.json`, `/r/tokens.json`
y `/r/rules.json`. Plantillas para consumidores:
`/agent/agent-rules.md` y `/agent/prompts/build-page.md` (ver
[Agentes IA](./apps/docs/content/docs/agents.mdx)).

## Contribuir

Ver [CONTRIBUTING.md](./CONTRIBUTING.md). Lee [SPEC.md](./SPEC.md) antes de proponer cambios.

## Flujo de trabajo

- [AGENTS.md](./AGENTS.md) — guía operativa para agentes y colaboradores.
- [Stitch design workflow](./docs/design/stitch-workflow.md) — cómo solicitar exploraciones de diseño a Stitch (manual, con API key).
- [docs/definition-of-done.md](./docs/definition-of-done.md) — checklist de cierre.
- [docs/core-vs-demos.md](./docs/core-vs-demos.md) — qué está en core y qué solo en demos (#111).
- [docs/adoption-feedback-wasistant.md](./docs/adoption-feedback-wasistant.md) — triage del handoff de Wasistant y follow-ups (#146).
- [docs/i18n.md](./docs/i18n.md) — convención de copy/mensajes por componente y frontera de i18n ACME-UI vs consumidor (#196).
- [docs/performance-research.md](./docs/performance-research.md) — investigación y priorización de performance (#192).
- [docs/screenshots.md](./docs/screenshots.md) — capturas del sitio de docs por grupos de rutas (workflow `screenshots`, sin mergear).
- [Guía de agentes](./apps/docs/content/docs/agents.mdx) — punto de entrada para construir con agentes; guías y prompts en `/docs/agents` (#205/#208/#209).
- [docs/workflow-plan.md](./docs/workflow-plan.md) — auditoría del flujo, branch protection y plan de issues.
- [docs/deployment.md](./docs/deployment.md) — despliegue CI-based en Railway (URL actual, variables, health checks).
