# Contrato: spinner
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/spinner.tsx` · **RegDeps:** `utils`
- **API:** `Spinner` (`React.ComponentProps<"svg">`)
- **Anatomía:** `<svg data-slot="spinner">` (`size-4 animate-spin`, `currentColor`, track `opacity-25` + arco `strokeLinecap="round"`).
- **A11y:** `role="status"` + `aria-label="Cargando"` por defecto. Cuando vive dentro de un elemento que ya anuncia `aria-busy` (ej. `Button`), el padre pasa `aria-hidden="true"`.
- **Checklist:**
  - [ ] Hereda color del padre.
  - [ ] Respeta `prefers-reduced-motion`.
  - [ ] `className` puede sobreescribir tamaño.
