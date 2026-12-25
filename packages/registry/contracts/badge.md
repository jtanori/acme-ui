# Contrato: badge
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/badge.tsx` · **Deps:** `class-variance-authority` · **RegDeps:** `utils`
- **API:** `Badge`, `badgeVariants` (R12). Props: `variant` + `React.ComponentProps<"span">`.
  - `variant`: `default` | `secondary` | `outline` | `destructive` | `success` | `warning` | `info` (default: `default`) + variantes soft pill `defaultSoft` | `secondarySoft` | `destructiveSoft` | `successSoft` | `warningSoft` | `infoSoft` (tint `/10` + texto semántico; el texto usa el par `--{primary,destructive,success,warning,info}-soft-foreground`, calibrado ≥4.5:1 sobre el tint en ambos temas) para estados en tablas y listas. Excepción: `secondarySoft` usa el par sólido `bg-secondary`/`text-secondary-foreground` (sin tint `/10`); el resto usa tint + `--*-soft-foreground`
- **Anatomía:** `<span data-slot="badge">` (`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium [&_svg]:size-3 [&_svg]:shrink-0`).
- **Reglas:** Variantes de estado son sólidas usando pares token/`-foreground` (R2, R5). No es interactivo; si debe ser clicable, usar `Button` o envolver en link.
- **Checklist:**
  - [ ] Las 7 variantes pasan contraste R5 en light y dark.
  - [ ] Iconos internos fijados a `size-3`.
