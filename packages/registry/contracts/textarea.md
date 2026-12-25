# Contrato: textarea
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/textarea.tsx` · **RegDeps:** `utils`
- **API:** `Textarea` (`React.ComponentProps<"textarea">`, `forwardRef`).
- **Anatomía:** `<textarea data-slot="textarea">` (`min-h-16 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors field-sizing-content`).
- **Estados & A11y:** Exacta paridad visual y de estados con `Input`: `focus-visible` (`border-ring` + `ring-[3px]`), `disabled` (`bg-muted` + `text-muted-foreground`), `aria-invalid` (`border-destructive` + ring destructive).
- **Reglas:** Sin prop `error`; validación vía `aria-invalid` (R9). Compatible con `FormField`.
- **Checklist:**
  - [ ] Paridad visual de borde/padding/focus con `Input`.
  - [ ] `aria-invalid="true"` aplica destructive.
  - [ ] `disabled` bloquea resize/interacción.
