# Contrato: page
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/page.tsx` · **RegDeps:** `utils`
- **API:** `PageContainer`, `PageHeader`, `PageTitle`, `PageDescription`, `PageActions`.
- **Anatomía:** `data-slot="page-container"` (`mx-auto flex w-full max-w-6xl flex-col gap-6 p-6`), `page-header` (`flex flex-wrap items-start justify-between gap-4`), `page-title` (`<h1>`, `text-2xl font-semibold tracking-tight`), `page-description` (`text-sm text-muted-foreground`), `page-actions`.
- **Reglas:** Un único `PageTitle` (`<h1>`) por ruta. `max-w-*` sobreescribible vía `className` (ej. `max-w-4xl` en Settings).
- **Checklist:**
  - [ ] Header hace wrap limpio en móvil sin desbordar acciones.
  - [ ] Tipografía cumple la escala de `SPEC.md` §4.4.
