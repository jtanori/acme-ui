# Contrato: select
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/select.tsx` · **Deps:** `@radix-ui/react-select`, `lucide-react` · **RegDeps:** `utils`
- **Superficie:** Trigger = control `h-9`; Content = **Nivel 2** (`bg-popover border shadow-md z-(--z-popover)`).
- **API:** `Select`, `SelectGroup`, `SelectValue`, `SelectTrigger`, `SelectContent`, `SelectLabel`, `SelectItem`, `SelectSeparator`, `SelectScrollUpButton`, `SelectScrollDownButton`.
- **Anatomía:** `data-slot="select-trigger"` (`h-9`, paridad exacta con `Input` + `ChevronDown`), `data-slot="select-content"` (Portal + `animate-scale-in/out`), `data-slot="select-item"` (`Check` a la derecha; en items marcados (`data-[state=checked]`) el icono indicador usa `text-primary`, `focus:bg-accent focus:text-accent-foreground`).
- **Estados & A11y:** Trigger soporta `aria-invalid` y `disabled` igual que `Input` (`disabled:bg-muted disabled:text-muted-foreground`) y mantiene el halo de campo (`focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50`). El menú abierto usa `focus:bg-accent` (tinte azulado) y check a la derecha en `text-primary`. Teclado: flechas, typeahead, `Enter`, `Esc`.
- **Checklist:**
  - [ ] Funciona dentro de `Dialog` sin clipping ni problema de z-index (R15).
  - [ ] `aria-invalid="true"` pinta el trigger.
  - [ ] `placeholder` usa `text-muted-foreground`.
