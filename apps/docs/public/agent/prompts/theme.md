# Custom theme generation prompt (for agents)

Parámetros de entrada:

- `theme_name`: nombre del tema (p. ej. `brand-teal`).
- `brand_primary`: color/tono primario en OKLCH o hex.
- `brand_primary_hover`: hover calibrado para R5.
- `neutral_tone`: matiz/tono de neutros.
- `radius`: radio base (por defecto 0.625rem; escala `xs=0.25rem`, `sm/md/lg/xl`).
- `font_sans`: familia sans; `font_mono` opcional (solo si se usa `kbd`/`command`).
- `dark_mode`: `yes` | `no` (si `no`, tema light-only con `--light-only`).

## Reglas no negociables

- Parte de `theme-base` o de `packages/registry/themes/example-brand.css`; no
  omitas tokens/mappings requeridos de `packages/tokens/theme-contract.json`.
- Remapea solo tokens semánticos en `:root` (y `.dark` si aplica); no edites
  componentes ni uses primitivas directamente en ellos (R1/R34).
- Conserva `@theme inline` mappings (`--color-*`, radios, sombras, z-tiers,
  motion) para que las utilidades de Tailwind resuelvan.
- Mantén contraste R5 (`foreground/background ≥ 15:1`, pares de texto ≥ 4.5:1,
  `primary`/`primary-hover` con su foreground ≥ 4.5:1).
- Dark mode: superficies elevadas por luminosidad, bordes alpha y scrim propio;
  si el producto es light-only, elimina `.dark` y valida con `--light-only`.
- No publiques presets con nombres que no existan en `registry.json`; un tema
  custom es un CSS del consumidor o un item `registry:theme` que tú registres.

## Validación

```bash
node scripts/check-theme.mjs path/to/theme.css
node scripts/check-theme.mjs path/to/theme.css --light-only
```

## Entrega

1. CSS completo del tema.
2. Tabla de tokens remapeados vs defaults.
3. Resultado del checker (y decisión light-only/dark).
4. Si se empaqueta como `registry:theme`: estructura de archivo `themes/<name>.css`
   con `target` de consumo y entrada en el `registry.json` del consumidor.
