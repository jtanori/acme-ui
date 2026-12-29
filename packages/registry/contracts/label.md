# Contrato: label
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/label.tsx` · **Deps:** `@radix-ui/react-label` · **RegDeps:** `utils`
- **API:** `Label` (`React.ComponentProps<typeof LabelPrimitive.Root>`, `forwardRef`).
- **Anatomía:** `<LabelPrimitive.Root data-slot="label">` (`flex items-center gap-2 text-sm font-medium leading-none select-none`).
- **Estados & A11y:** Se atenúa automáticamente cuando el control asociado (peer) o el grupo está deshabilitado (`peer-disabled:cursor-not-allowed peer-disabled:opacity-50 group-data-[disabled=""]:opacity-50 group-data-[disabled="true"]:opacity-50`). El selector de grupo compara **valor**: Radix emite `data-disabled=""`, así que `group-data-[disabled=true]` nunca casaba y la etiqueta de un grupo deshabilitado se quedaba con su opacidad normal; a la inversa, un selector por presencia (`group-data-[disabled]`) atenuaría también un `data-disabled="false"` explícito de un wrapper del consumidor, por lo que se matchean solo los dos valores con los que se marca un control deshabilitado.
- **Checklist:**
  - [ ] Click en label enfoca el control `htmlFor`.
  - [ ] Doble click no selecciona texto accidentalmente.
  - [ ] Una etiqueta habilitada con `data-disabled="false"` no se atenúa.
