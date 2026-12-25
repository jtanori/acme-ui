# Contrato: breadcrumb
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/breadcrumb.tsx` · **Deps:** `@radix-ui/react-slot`, `lucide-react` · **RegDeps:** `utils`
- **API:** `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink` (`asChild`), `BreadcrumbPage`, `BreadcrumbSeparator`, `BreadcrumbEllipsis` (decorativo por defecto — `<span>` presentacional, contrato previo preservado; modo operable con `asChild` sobre un `<button type="button">` propio, a envolver en `DropdownMenuTrigger asChild`/`PopoverTrigger asChild` para el menú de ruta colapsada).
- **Anatomía:** `<nav aria-label="breadcrumb" data-slot="breadcrumb">` > `<ol data-slot="breadcrumb-list">` > `<li data-slot="breadcrumb-item">`.
- **A11y:** `BreadcrumbPage` usa `aria-current="page"`, `aria-disabled="true"` y `font-medium text-foreground`. `Separator` es `role="presentation" aria-hidden="true"`. `Ellipsis` decorativo es `<span role="presentation" aria-hidden="true">` sin foco (uso bare legacy compatible); en modo `asChild` el botón del consumidor recibe `aria-label="Mostrar ruta oculta"`, la pill de hover y la receta de foco — nunca un botón focalizable sin acción. `BreadcrumbLink` lleva pill de hover (`rounded-md px-1.5 py-0.5 -mx-1.5 hover:bg-accent hover:text-accent-foreground`).
- **Checklist:**
  - [ ] Compatible con `next/link` vía `asChild`.
  - [ ] Último elemento en `text-foreground`, ancestros en `text-muted-foreground`.
