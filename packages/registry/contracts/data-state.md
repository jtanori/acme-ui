# Contrato: data-state
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/data-state.tsx` · **Deps:** `lucide-react` · **RegDeps:** `skeleton`, `empty`, `error-state`
- **API:** `DataState<T>` (`status: "pending" | "error" | "success"`, `data?: T`, `isEmpty?: (data: T) => boolean`, `onRetry?: () => void`, `loading?: ReactNode`, `error?: ReactNode`, `empty?: ReactNode`, `messages?: Partial<DataStateMessages>` (`ErrorStateMessages` + `emptyTitle` `"Sin resultados"`, `emptyDescription` `"No hay datos para mostrar todavía."`; `defaultDataStateMessages` exportado), `children: (data: T) => ReactNode`). El fallback de error pasa `messages` a `ErrorState`; los slots `error`/`empty`/`loading` siguen ganando.
- **Reglas:** Orden de resolución inviolable `pending > error > empty > success` (R19). Default `isEmpty`: `Array.isArray(data) && data.length === 0`. Durante refetch con datos previos, el consumidor mantiene `status="success"` (R21).
- **Checklist:**
  - [ ] Error con datos vacíos muestra `error`, nunca `empty`.
  - [ ] `children` recibe `data: T` tipado no-nulo.
  - [ ] Acepta overrides contextuales en `loading`/`error`/`empty`.
