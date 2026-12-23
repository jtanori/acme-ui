# Contrato: separator
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/separator.tsx` · **Deps:** `@radix-ui/react-separator` · **RegDeps:** `utils`
- **API:** `Separator` (`orientation?: "horizontal" | "vertical"`, `decorative?: boolean` default `true`).
- **Anatomía:** `data-slot="separator"` (`shrink-0 bg-border`; horizontal `h-px w-full`, vertical `h-full w-px`).
- **A11y:** `decorative=true` emite `role="none"`; `decorative=false` emite `role="separator"` con `aria-orientation`.
- **Checklist:**
  - [ ] Usa `bg-border` (alpha en dark).
  - [ ] Orientación vertical funciona dentro de flex headers.
