# Contrato: badge
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/badge.tsx` · **Deps:** `class-variance-authority` · **RegDeps:** `utils`
- **API:** `Badge`, `badgeVariants` (R12). Props: `variant` + `React.ComponentProps<"span">`.
  - `variant`: `default` | `secondary` | `outline` | `destructive` | `success` | `warning` | `info` (default: `default`) + variantes soft pill `defaultSoft` | `secondarySoft` | `destructiveSoft` | `successSoft` | `warningSoft` | `infoSoft` (tint `/10` + texto semántico; el texto usa el par `--{primary,destructive,success,warning,info}-soft-foreground`, calibrado ≥4.5:1 sobre el tint en ambos temas) para estados en tablas y listas. Excepción: `secondarySoft` usa el par sólido `bg-secondary`/`text-secondary-foreground` (sin tint `/10`); el resto usa tint + `--*-soft-foreground`. Las soft usan `rounded-full` **por decisión de diseño** (pill); el radio base de Badge es `rounded-md`.
- **Anatomía:** `<span data-slot="badge">` (`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium [&_svg]:size-3 [&_svg]:shrink-0`); las variantes soft sustituyen `rounded-md` por `rounded-full`. `className` se fusiona con `cn()` al final (R34): `className="rounded-md"` sobrescribe el pill sin editar el componente.
- **Reglas:** Variantes de estado son sólidas usando pares token/`-foreground` (R2, R5). No es interactivo; si debe ser clicable, usar `Button` o envolver en link. El radio pill de las soft es intencional; para un radio consistente con las sólidas, el consumidor aplica `className="rounded-md"` (patrón R34, verificado en el sandbox de docs).
- **Checklist:**
  - [ ] Las 7 variantes pasan contraste R5 en light y dark.
  - [ ] Iconos internos fijados a `size-3`.
  - [ ] Override de radio soft con `className="rounded-md"` documentado y cubierto por behavior check.
