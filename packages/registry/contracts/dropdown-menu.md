# Contrato: dropdown-menu
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/dropdown-menu.tsx` · **Deps:** `@radix-ui/react-dropdown-menu`, `lucide-react` · **RegDeps:** `utils`
- **Superficie:** **Nivel 2** (`z-(--z-popover) min-w-40 overflow-hidden rounded-lg border bg-popover p-1 text-popover-foreground shadow-md`).
- **API:** `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuGroup`, `DropdownMenuItem` (`variant?: "default" | "destructive"`, `inset?: boolean`), `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem`, `DropdownMenuLabel`, `DropdownMenuSeparator`, `DropdownMenuShortcut`, `DropdownMenuSub`, `DropdownMenuSubTrigger`, `DropdownMenuSubContent`.
- **Anatomía:** `data-slot="dropdown-menu-*"`. Items con `focus:bg-accent focus:text-accent-foreground`, iconos `[&_svg]:size-4 [&_svg]:text-muted-foreground`; en items marcados (`data-[state=checked]`) el icono indicador (`Check`/`Circle`) usa `text-primary`. Los items no llevan anillo de foco: el roving focus se indica con el realce `bg-accent`. Variante `destructive` aplica `text-destructive focus:bg-destructive/10 focus:text-destructive`.
- **A11y:** Navegación completa con flechas, typeahead, submenús con flecha derecha/izquierda.
- **Checklist:**
  - [ ] Variante `destructive` legible en ambos temas.
  - [ ] Flota sobre `Dialog` (z-60).
  - [ ] `disabled` en item no es enfocable ni clicable.
