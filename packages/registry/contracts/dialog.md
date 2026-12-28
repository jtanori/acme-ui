# Contrato: dialog
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/dialog.tsx` · **Deps:** `@radix-ui/react-dialog`, `lucide-react` · **RegDeps:** `utils`
- **Superficie:** **Nivel 3** — Overlay `z-(--z-overlay) bg-scrim backdrop-blur-sm` (R17; `--scrim` velo oscuro 60% light / 70% dark) + Content `z-(--z-modal) w-[calc(100%-2rem)] max-w-120 (480px) rounded-xl border bg-card p-6 shadow-lg`. El overlay requiere theme-base actualizado (tokens `--scrim`/`--color-scrim`): al actualizar overlays, reinstalar el tema.
- **API:** `Dialog`, `DialogTrigger`, `DialogClose`, `DialogOverlay`, `DialogContent` (`showCloseButton?: boolean` default `true`, `messages?: Partial<DialogMessages>` con `close` default `"Cerrar"`; `defaultDialogMessages` exportado), `DialogHeader`, `DialogFooter`, `DialogTitle`, `DialogDescription`.
- **Anatomía:** `data-slot="dialog-overlay"`, `dialog-content`, `dialog-close`, `dialog-header`, `dialog-footer`, `dialog-title`, `dialog-description`.
- **Reglas:** Centrado exclusivamente con `[translate:-50%_-50%]` para no colisionar con keyframes `scale`. `DialogTitle` obligatorio por a11y (puede ser `sr-only`).
- **Checklist:**
  - [ ] Focus trap activo y restauración de foco al cerrar.
  - [ ] `Popover`/`Select` dentro del `Dialog` queda encima.
  - [ ] Scrim cambia al alternar `.dark`.
