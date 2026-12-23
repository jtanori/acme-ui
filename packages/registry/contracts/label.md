# Contrato: label
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/label.tsx` · **Deps:** `@radix-ui/react-label` · **RegDeps:** `utils`
- **API:** `Label` (`React.ComponentProps<typeof LabelPrimitive.Root>`, `forwardRef`).
- **Anatomía:** `<LabelPrimitive.Root data-slot="label">` (`flex items-center gap-2 text-sm font-medium leading-none select-none`).
- **Estados & A11y:** Se atenúa automáticamente cuando el control asociado (peer) o el grupo está deshabilitado (`peer-disabled:cursor-not-allowed peer-disabled:opacity-50 group-data-[disabled=true]:opacity-50`).
- **Checklist:**
  - [ ] Click en label enfoca el control `htmlFor`.
  - [ ] Doble click no selecciona texto accidentalmente.
