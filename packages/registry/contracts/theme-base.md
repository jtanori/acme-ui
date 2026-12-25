# Contrato: theme-base
- **Tipo:** `registry:theme` · **Archivo:** `themes/base.css` · **Target:** `app/globals.css`
- **Contenido:** Capa 1 (primitivos OKLCH Stitch Grupo A + acentos + `--radius`), Capa 2 (semánticos light + `.dark` con `primary #4B82FF` / foreground `#04060B` por R5, `primary-hover` opaco calibrado R5 y bordes alpha R14), `@theme inline` (incluye `--radius-xs` 4px), elevación (`--shadow-sm..xl`), motion (`fade`/`scale`/`slide-in/out`), z-tiers (`--z-sticky`…`--z-tooltip`), layout (`--sidebar-width*`), `@layer base` (defaults + `prefers-reduced-motion`).
- **Reglas:** R1–R6, R14, R15, R18, R33.
- **Checklist:**
  - [ ] Toggle `.dark` remapea todo sin tocar componentes.
  - [ ] `bg-primary/10` funciona vía `@theme inline`.
  - [ ] `pnpm check:contrast` pasa (R5); dark primary usa foreground oscuro `#04060B`; `primary-hover` ≥4.5:1 en ambos temas.
  - [ ] `prefers-reduced-motion` anula duraciones.
