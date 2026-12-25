# Contrato: breadcrumb
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/breadcrumb.tsx` · **Deps:** `@radix-ui/react-slot`, `lucide-react` · **RegDeps:** `utils`
- **API:** `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink` (`asChild`), `BreadcrumbPage`, `BreadcrumbSeparator`, `BreadcrumbEllipsis` (botón real `forwardRef`; envolver en `DropdownMenuTrigger asChild`/`PopoverTrigger asChild` para el menú de ruta colapsada).
- **Anatomía:** `<nav aria-label="breadcrumb" data-slot="breadcrumb">` > `<ol data-slot="breadcrumb-list">` > `<li data-slot="breadcrumb-item">`.
- **A11y:** `BreadcrumbPage` usa `aria-current="page"`, `aria-disabled="true"` y `font-medium text-foreground`. `Separator` es `role="presentation" aria-hidden="true"`. `Ellipsis` es un `<button type="button">` focalizable con `aria-label="Mostrar ruta oculta"` (no decorativo). `BreadcrumbLink` lleva pill de hover (`rounded-md px-1.5 py-0.5 -mx-1.5 hover:bg-accent hover:text-accent-foreground`).
- **Checklist:**
  - [ ] Compatible con `next/link` vía `asChild`.
  - [ ] Último elemento en `text-foreground`, ancestros en `text-muted-foreground`.
