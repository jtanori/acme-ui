# Contrato: card
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/card.tsx` · **Deps:** `class-variance-authority` · **RegDeps:** `utils`
- **Superficie:** **Nivel 1** (`rounded-xl border bg-card text-card-foreground shadow-sm`).
- **API:** `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`, `cardVariants` (R12).
  - `variant`: `default` | `interactive` (hover: `border-primary/50 shadow-md`, `focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background`).
- **Anatomía:** `data-slot="card"`, `card-header` (grid con `has-data-[slot=card-action]:grid-cols-[1fr_auto]`), `card-title`, `card-description`, `card-action`, `card-content`, `card-footer`.
- **Checklist:**
  - [ ] En dark se separa del canvas por luminosidad + borde alpha (R14).
  - [ ] `CardAction` se alinea arriba-derecha sin posicionamiento absoluto.
  - [ ] Radio exterior `rounded-xl` > contenido `rounded-md`.
