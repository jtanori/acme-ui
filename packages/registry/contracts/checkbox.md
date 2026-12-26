# Contrato: checkbox
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/checkbox.tsx` · **Deps:** `@radix-ui/react-checkbox`, `lucide-react` · **RegDeps:** `utils`
- **API:** `Checkbox` (`React.ComponentProps<typeof CheckboxPrimitive.Root>`, `forwardRef`). Soporta `checked`: `boolean | "indeterminate"`.
- **Anatomía:** `data-slot="checkbox"` (`size-4 shrink-0 rounded-xs border border-input shadow-sm`) > `data-slot="checkbox-indicator"` (`Check` o `Minus` en indeterminate, `size-3.5`).
- **Estados & A11y:** `data-[state=checked]` y `data-[state=indeterminate]` aplican `bg-primary border-primary text-primary-foreground`; `focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background`; `aria-invalid:border-destructive`; `disabled:opacity-50`. Teclado: `Space` alterna.
- **Checklist:**
  - [ ] Soporta `indeterminate` (vital para selección en lote de CRUD).
  - [ ] `aria-invalid` funciona.
  - [ ] `Space` alterna con foco visible.
