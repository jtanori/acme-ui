# Contrato: switch
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/switch.tsx` · **Deps:** `@radix-ui/react-switch` · **RegDeps:** `utils`
- **API:** `Switch` (`React.ComponentProps<typeof SwitchPrimitive.Root>`, `forwardRef`).
- **Anatomía:** `data-slot="switch"` (`inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-transparent px-0.5 shadow-sm transition-colors` (inset simétrico de 2px del thumb)) > `data-slot="switch-thumb"` (`size-4 rounded-full bg-background shadow-sm transition-transform data-[state=checked]:translate-x-3.5 data-[state=unchecked]:translate-x-0` (travel 14px = inset simétrico de 2px junto al `px-0.5` del track y el borde de 1px)).
- **Estados & A11y:** `data-[state=checked]:bg-primary`, `data-[state=unchecked]:bg-input`, `focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background`, `disabled:opacity-50`. `role="switch"` + `aria-checked` por Radix. Teclado: `Space`/`Enter`.
- **Checklist:**
  - [ ] Contraste claro entre thumb y track en light y dark.
  - [ ] Animación suave y respetuosa con `prefers-reduced-motion`.
