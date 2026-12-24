# Contrato: empty-first
- **Tipo:** `registry:block` · **Archivos:** `blocks/empty-first/page.tsx` · **RegDeps:** `page`, `data-state`, `empty`, `button`, `card`
- **Estructura:** `DataState` a nivel página completa. En `empty`: `grid flex-1 place-items-center p-6` > `Empty(max-w-md)` con CTA primaria (crear) + CTA secundaria (`variant="ghost"`, documentación/ejemplo).
- **Reglas:** R19, R20, R28. Nunca confundir con 404 (`not-found.tsx`).
- **Checklist:**
  - [ ] Centrado vertical/horizontal dentro de `main` del shell.
  - [ ] Pending muestra skeleton de página.
  - [ ] Error muestra `ErrorState` con retry.
