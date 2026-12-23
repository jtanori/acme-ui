# Contrato: form-field
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/form-field.tsx` · **RegDeps:** `utils`, `label`
- **API:** `FormField` (`label: string`, `error?: string`, `hint?: string`, `required?: boolean`, `children: React.ReactElement`).
- **Anatomía:** `data-slot="form-field"` (`grid gap-1.5`) > `Label` + control clonado + `<p data-slot="form-message" data-state="error|hint">`.
- **Estados & A11y:** Genera `id` vía `useId()`. Inyecta `id`, `aria-invalid={!!error || undefined}`, `aria-describedby` en el control hijo. `error` siempre tiene precedencia sobre `hint`. Asterisco requerido es `aria-hidden="true"`.
- **Reglas:** Acepta cualquier control compatible (`Input`, `Textarea`, `SelectTrigger`). El consumidor nunca escribe `htmlFor` ni `aria-describedby` manualmente.
- **Checklist:**
  - [ ] Click en label enfoca el control.
  - [ ] Screen reader lee el error vía `aria-describedby`.
  - [ ] `error` oculta `hint` y pinta el control en destructive.
