# Contrato: kbd
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/kbd.tsx` · **RegDeps:** `utils`
- **API:** `Kbd` (`React.ComponentProps<"kbd">`), `KbdGroup` (`React.ComponentProps<"span">`, `inline-flex items-center gap-1`).
- **Anatomía:** `<kbd data-slot="kbd">` (`inline-flex h-5 min-w-5 items-center justify-center gap-1 rounded-sm border bg-muted px-1.5 font-mono text-[11px] font-medium text-muted-foreground select-none [&_svg]:size-3 [&_svg]:shrink-0`).
- **Reglas:** Solo para atajos de teclado reales (`⌘K`, `⌘B`, `Esc`). Nunca para etiquetas de estado (eso es `Badge`).
- **Checklist:**
  - [ ] Usa `font-mono`.
  - [ ] Se lee bien dentro de `Button` y `DropdownMenuShortcut`.
