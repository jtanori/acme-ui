# Contrato: form-field
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/form-field.tsx` · **RegDeps:** `utils`, `label`
- **API:** `FormField` (`label: string`, `error?: string`, `hint?: string`, `required?: boolean`, `children: React.ReactElement`).
- **Anatomía:** `data-slot="form-field"` (`grid gap-1.5`) > `Label` + control clonado + hasta dos `<p data-slot="form-message" data-state="error|hint">` (error primero, hint debajo; misma slot por compatibilidad R35, distinguibles por `data-state` e `id`).
- **Estados & A11y:** Genera `id` vía `useId()`. Inyecta `id`, `aria-invalid={!!error || undefined}`, `aria-describedby` en el control hijo. `error` y `hint` pueden coexistir (error primero, descripción debajo); `aria-describedby` incluye ambos ids cuando ambos existen. Asterisco requerido es `aria-hidden="true"`.
- **Reglas:** Acepta cualquier control compatible (`Input`, `Textarea`, `SelectTrigger`). El consumidor nunca escribe `htmlFor` ni `aria-describedby` manualmente.
- **Checklist:**
  - [ ] Click en label enfoca el control.
  - [ ] Screen reader lee el error vía `aria-describedby`.
  - [ ] Con `error` + `hint`, ambos se renderizan y `aria-describedby` contiene los dos ids.
