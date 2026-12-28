# Contrato: error-state
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/error-state.tsx` · **Deps:** `lucide-react` · **RegDeps:** `empty`, `button`
- **API:** `ErrorState` (`title?: string`, `description?: string`, `code?: string`, `onRetry?: () => void`, `retryLabel?: string`, `retrying?: boolean`, `retryingLabel?: string`, `variant?: "default" | "compact"`, `messages?: Partial<ErrorStateMessages>` (`title`, `description`, `retryLabel`, `retryingLabel`; defaults ES en `defaultErrorStateMessages`) + props de `<div>`). Las props planas existentes ganan sobre `messages`.
- **Anatomía (default):** Compone `Empty` con `data-slot="error-state"`, `role="alert"`, `EmptyMedia variant="icon"` disco `rounded-full bg-destructive/10 text-destructive` + `CircleAlert`, `EmptyTitle`, `EmptyDescription`, chip mono `error-state-code` (`border bg-muted font-mono text-xs`, p. ej. `ERR_TIMEOUT · req_8f2c`) si hay `code`, y botón `outline sm` con `RotateCcw` (con `retrying`: `loading` + `retryingLabel` "Reintentando…"). **Compacta (`variant="compact"`):** fila `role="alert"` con `TriangleAlert` size-4 destructivo, título `text-sm font-medium`, `code` mono `text-xs text-muted-foreground` bajo el título y reintento a la derecha — para áreas parciales/tablas.
- **Reglas:** `onRetry` es obligatorio en todo error recuperable (R22). Se anuncia automáticamente vía `role="alert"` (R25).
- **Checklist:**
  - [ ] `role="alert"` presente.
  - [ ] Contraste de icono destructive sobre `bg-destructive/10` válido en ambos temas.
  - [ ] Botón retry dispara `onRetry`.
