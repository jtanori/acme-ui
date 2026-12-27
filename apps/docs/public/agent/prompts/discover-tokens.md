# Token discovery prompt (for agents)

Before generating or editing a theme, read the canonical token contract:

1. `/r/tokens.json` — tokens light/dark generados desde `packages/tokens/globals.css`.
2. `/r/contracts.json` — contratos de componentes/bloques y qué tokens consumen.
3. `packages/tokens/theme-contract.json` — lista canónica de tokens/mappings
   **requeridos** y **opcionales** (incluye `--scrim`, `--primary-soft-foreground`
   y los `*-soft-foreground`).
4. `apps/docs/content/docs/theming.mdx` y `tokens.mdx` — reglas R1–R6/R14/R15.

## Checklist de descubrimiento

- [ ] Identifica los tokens semánticos que tu marca necesita remapear.
- [ ] Mantén todos los tokens/mappings requeridos del manifiesto; no inventes
      nombres ACME nuevos para reemplazar existentes.
- [ ] Separa tokens propios del consumidor de los nombres semánticos ACME.
- [ ] Verifica contraste R5 y tokens faltantes con
      `node scripts/check-theme.mjs <tu-tema.css> [--light-only]`.
- [ ] No uses primitivas (`--neutral-*`, `--blue-*`, …) directamente en
      componentes; solo en la capa de tema.

## Salida esperada

Un resumen de tokens remapeados, tokens propios añadidos (si los hay), resultado
del checker y cualquier decisión de modo claro/oscuro (un tema light-only debe
declararse con `--light-only`).
