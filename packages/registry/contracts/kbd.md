# Contrato: kbd
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/kbd.tsx` · **RegDeps:** `utils`
- **API:** `Kbd` (`React.ComponentProps<"kbd">` + `variant: "default" | "inverted"`, default `default`; expone `kbdVariants` R12), `KbdGroup` (`React.ComponentProps<"span">`, `inline-flex items-center gap-2`). `inverted` = chip claro translúcido (`bg-background/20 text-background`) para vivir sobre superficies oscuras (Tooltip invertido, botones `default`).
- **Anatomía:** `<kbd data-slot="kbd">` (`inline-flex h-5 min-w-5 items-center justify-center gap-1 rounded-sm border px-1.5 font-mono text-xs font-medium select-none [&_svg]:size-3 [&_svg]:shrink-0`; `default`: `border-border bg-muted text-muted-foreground`, `inverted`: `border-transparent bg-background/20 text-background`).
- **Reglas:** Solo para atajos de teclado reales (`⌘K`, `⌘B`, `Esc`). Nunca para etiquetas de estado (eso es `Badge`).
- **Checklist:**
  - [ ] Usa `font-mono`.
  - [ ] Se lee bien dentro de `Button` y `DropdownMenuShortcut`.
