# Contrato: error-state
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/error-state.tsx` · **Deps:** `lucide-react` · **RegDeps:** `empty`, `button`
- **API:** `ErrorState` (`title?`, `description?`, `onRetry?: () => void`, `retryLabel?` + props de `Empty`).
- **Anatomía:** Compone `Empty` con `data-slot="error-state"`, `role="alert"`, `EmptyMedia` en `bg-destructive/10 text-destructive` + `TriangleAlert`, y botón `outline sm` con `RotateCcw`.
- **Reglas:** `onRetry` es obligatorio en todo error recuperable (R22). Se anuncia automáticamente vía `role="alert"` (R25).
- **Checklist:**
  - [ ] `role="alert"` presente.
  - [ ] Contraste de icono destructive sobre `bg-destructive/10` válido en ambos temas.
  - [ ] Botón retry dispara `onRetry`.
