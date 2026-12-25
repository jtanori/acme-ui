# Contrato: sonner
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/sonner.tsx` · **Deps:** `sonner`, `lucide-react` · **RegDeps:** `utils`
- **Superficie:** **Nivel 2** en `z-(--z-toast)` (70) — encima de modales, debajo de tooltips (R15).
- **API:** `Toaster` (props de Sonner) + re-export o uso directo de `toast` de `sonner`.
- **Anatomía:** Mapea `--normal-bg/text/border` a `var(--popover)`, `var(--popover-foreground)`, `var(--border)`, `--border-radius` a `var(--radius-lg)`, `--warning-bg`/`--info-bg` también a `var(--popover)`. `closeButton` por defecto (desactivable vía props). Iconos coloreados con `text-success`, `text-destructive`, `text-warning`, `text-info`.
- **Reglas:** Solo para feedback transitorio de acciones. Errores críticos persistentes usan `ErrorState` o feedback inline.
- **Checklist:**
  - [ ] Cambia de tema instantáneamente con `.dark`.
  - [ ] Visible sobre un `Dialog` abierto.
  - [ ] 4 tipos semánticos muestran su icono y token.
