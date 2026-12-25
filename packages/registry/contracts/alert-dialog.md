# Contrato: alert-dialog
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/alert-dialog.tsx` · **Deps:** `@radix-ui/react-alert-dialog` · **RegDeps:** `utils`, `button`
- **Superficie:** **Nivel 3** — idéntica a `Dialog` (`z-(--z-overlay)` + `z-(--z-modal)` + scrim adaptativo + `animate-scale-in/out`). Requiere theme-base actualizado (tokens `--scrim`/`--color-scrim`): al actualizar overlays, reinstalar el tema.
- **API:** `AlertDialog`, `AlertDialogTrigger`, `AlertDialogContent` (`max-w-120` = 480px, scrim `--scrim`), `AlertDialogMedia`, `AlertDialogHeader`, `AlertDialogFooter`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogAction`, `AlertDialogCancel`. `AlertDialogMedia` = disco destructivo (`size-10 rounded-full bg-destructive/10 text-destructive`) junto al header (componer en fila `flex gap-3`). Sin botón de cierre por defecto.
- **Anatomía:** `data-slot="alert-dialog-*"`. `AlertDialogAction` reutiliza `buttonVariants()` (soporta `variant="destructive"`); `AlertDialogCancel` reutiliza `buttonVariants({ variant: "outline" })` (R12).
- **A11y:** Emite `role="alertdialog"`. **No** cierra al hacer click fuera (exige decisión explícita). Foco inicial va a `AlertDialogCancel` para acciones destructivas.
- **Checklist:**
  - [ ] Click en overlay NO cierra.
  - [ ] `Esc` dispara cancel.
  - [ ] Foco inicial seguro en Cancelar.
