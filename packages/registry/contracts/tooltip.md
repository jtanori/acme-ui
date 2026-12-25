# Contrato: tooltip
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/tooltip.tsx` · **Deps:** `@radix-ui/react-tooltip` · **RegDeps:** `utils`
- **Superficie:** **Nivel 2 — Excepción invertida** (`z-(--z-tooltip) rounded-md bg-foreground px-2.5 py-1.5 text-xs text-background shadow-md`).
- **API:** `TooltipProvider`, `Tooltip`, `TooltipTrigger`, `TooltipContent` (`sideOffset=4`).
- **Anatomía:** `data-slot="tooltip-content"` en `Portal`, `max-w-64`, con `data-slot="tooltip-arrow"` (`fill-foreground`) apuntando al trigger en las cuatro direcciones. Con `asChild` no se renderiza la flecha (Radix Slot exige un único hijo; la flecha sería un segundo hijo). Un `Kbd variant="inverted"` dentro del contenido hereda el contraste sobre la superficie invertida.
- **Estados & A11y:** `data-[state=delayed-open]:animate-fade-in`, `closed:animate-fade-out`. Requiere `TooltipProvider` en root. Nunca contener elementos interactivos (usar `Popover`).
- **Checklist:**
  - [ ] Visible sobre `Dialog` y `Popover` (z-80).
  - [ ] Funciona con foco de teclado además de hover.
  - [ ] Contraste invertido válido en ambos temas.
