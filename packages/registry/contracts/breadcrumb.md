# Contrato: breadcrumb
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/breadcrumb.tsx` · **Deps:** `@radix-ui/react-slot`, `lucide-react` · **RegDeps:** `utils`
- **API:** `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink` (`asChild`), `BreadcrumbPage`, `BreadcrumbSeparator`, `BreadcrumbEllipsis`.
- **Anatomía:** `<nav aria-label="breadcrumb" data-slot="breadcrumb">` > `<ol data-slot="breadcrumb-list">` > `<li data-slot="breadcrumb-item">`.
- **A11y:** `BreadcrumbPage` usa `aria-current="page"` y `aria-disabled="true"`. `Separator` y `Ellipsis` son `role="presentation" aria-hidden="true"`.
- **Checklist:**
  - [ ] Compatible con `next/link` vía `asChild`.
  - [ ] Último elemento en `text-foreground`, ancestros en `text-muted-foreground`.
