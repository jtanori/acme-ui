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
pnpm check:all        # typecheck + lint + registry + contrast
pnpm build            # build registry + docs
```

## Estructura

- `packages/registry/` — componentes, blocks, contracts, registry.json
- `packages/tokens/` — globals.css (fuente de verdad visual)
- `apps/docs/` — sitio de documentación + registry host
- `SPEC.md` — especificación completa (reglas R1–R35)

## Distribución

```bash
npx shadcn@latest add https://ui.acme.dev/r/button.json
```

## Contribuir

Ver [CONTRIBUTING.md](./CONTRIBUTING.md). Lee [SPEC.md](./SPEC.md) antes de proponer cambios.
