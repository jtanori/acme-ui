# Contrato: spinner
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/spinner.tsx` · **RegDeps:** `utils`
- **API:** `Spinner` (`React.ComponentProps<"svg">` + `messages?: Partial<SpinnerMessages>` con `loading` default `"Cargando"`; `defaultSpinnerMessages` exportado). Un `aria-label` explícito del consumidor gana sobre `messages.loading`.
- **Anatomía:** `<svg data-slot="spinner">` (`size-4 animate-spin`, `currentColor`, track `opacity-25` + arco `strokeLinecap="round"`, `strokeWidth=3`). Tamaños 12/16/24/32px vía `className` (`size-3|4|6|8`).
- **A11y:** `role="status"` + `aria-label="Cargando"` por defecto. Cuando vive dentro de un elemento que ya anuncia `aria-busy` (ej. `Button`), el padre pasa `aria-hidden="true"`.
- **Checklist:**
  - [ ] Hereda color del padre.
  - [ ] Respeta `prefers-reduced-motion`.
  - [ ] `className` puede sobreescribir tamaño.
