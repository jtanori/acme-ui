# Contrato: switch
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/switch.tsx` · **Deps:** `@radix-ui/react-switch` · **RegDeps:** `utils`
- **API:** `Switch` (`React.ComponentProps<typeof SwitchPrimitive.Root>`, `forwardRef`).
- **Anatomía:** `data-slot="switch"` (`inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-transparent shadow-sm transition-colors`) > `data-slot="switch-thumb"` (`size-4 rounded-full bg-background shadow-sm transition-transform data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0`).
- **Estados & A11y:** `data-[state=checked]:bg-primary`, `data-[state=unchecked]:bg-input`, `focus-visible:ring-[3px]`, `disabled:opacity-50`. `role="switch"` + `aria-checked` por Radix. Teclado: `Space`/`Enter`.
- **Checklist:**
  - [ ] Contraste claro entre thumb y track en light y dark.
  - [ ] Animación suave y respetuosa con `prefers-reduced-motion`.
