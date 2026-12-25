# Contrato: input
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/input.tsx` · **RegDeps:** `utils`
- **API:** `Input` (`React.ComponentProps<"input">`, `forwardRef`). Altura fija `h-9` (par con `Button default`).
- **Anatomía:** `<input data-slot="input">`.
- **Estados & A11y:** `focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50`; `disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground` (el botón `file:` se renderiza como chip `bg-secondary` con `border-input`); error declarativo vía `aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40` (R9). Estiliza `file:*` y `placeholder:text-muted-foreground`.
- **Reglas:** Sin prop `error` ni variantes de tamaño.
- **Checklist:**
  - [ ] `aria-invalid="true"` cambia borde y ring.
  - [ ] `type="file"` se ve limpio en ambos temas.
  - [ ] `ref` llega al `<input>`.
