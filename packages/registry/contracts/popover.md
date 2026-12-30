# Contrato: popover
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/popover.tsx` · **Deps:** `@radix-ui/react-popover` · **RegDeps:** `utils`
- **Superficie:** **Nivel 2** (`z-(--z-popover) rounded-lg border bg-popover p-4 text-popover-foreground shadow-md`).
- **API:** `Popover`, `PopoverTrigger`, `PopoverContent` (`align="center"`, `sideOffset=4`, `portalContainer?` para montar el portal en un contenedor con tokens propios, p. ej. el marco de tema del sandbox), `PopoverAnchor`.
- **Anatomía:** `data-slot="popover-content"` dentro de `Portal`.
- **Estados & A11y:** Anima vía `data-[state=open]:animate-scale-in` / `closed:animate-scale-out` (R16). `Esc` cierra y devuelve foco al trigger.
- **Checklist:**
  - [ ] Flota sobre `Dialog` (z-60 > z-50, R15).
  - [ ] Cierra al click fuera y `Esc`.
