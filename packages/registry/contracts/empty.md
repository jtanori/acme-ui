# Contrato: empty
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/empty.tsx` · **Deps:** `class-variance-authority` · **RegDeps:** `utils`
- **API:** `Empty`, `EmptyMedia` (`variant?: "default" | "icon"`), `EmptyTitle`, `EmptyDescription`, `EmptyContent`, `emptyMediaVariants` (R12).
- **Anatomía:** `data-slot="empty"` (`flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-8 text-center`) > `empty-media`, `empty-title` (`h3`), `empty-description` (`max-w-md text-balance text-sm text-muted-foreground`), `empty-content`.
- **Reglas:** Base de todo estado no-content. Cuando se embebe en `Table` o `Card`, pasar `className="border-0"` (R7). Diferenciar CTA de creación vs limpieza de filtros vs navegación (R20).
- **Checklist:**
  - [ ] `className="border-0"` elimina el borde punteado.
  - [ ] `EmptyMedia variant="icon"` mantiene `size-10` con SVG `size-5`.
