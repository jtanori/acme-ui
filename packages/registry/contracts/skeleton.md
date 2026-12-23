# Contrato: skeleton
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/skeleton.tsx` · **RegDeps:** `utils`
- **API:** `Skeleton` (`React.ComponentProps<"div">`).
- **Anatomía:** `<div data-slot="skeleton" aria-hidden="true">` (`animate-pulse rounded-md bg-muted`).
- **A11y:** Siempre `aria-hidden="true"` (R25); la carga se anuncia en el contenedor padre vía `aria-busy="true"`.
- **Reglas:** Debe replicar las dimensiones del contenido real (R24).
- **Checklist:**
  - [ ] Invisible a screen readers.
  - [ ] Respeta `prefers-reduced-motion`.
  - [ ] Visible sobre `background` y `card` en ambos temas.
