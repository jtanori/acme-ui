# Contrato: shell
- **Tipo:** `registry:block` · **Archivos:** `blocks/shell/{layout,app-sidebar,site-header}.tsx` · **RegDeps:** `sidebar`, `breadcrumb`, `button`, `separator`, `avatar`, `badge`, `dropdown-menu`, `page`, `kbd`
- **Estructura:** `SidebarProvider > flex h-svh w-full overflow-hidden > AppSidebar + SidebarInset > SiteHeader(sticky z-header bg-background/80 backdrop-blur-sm) + main(flex-1 overflow-auto)`.
- **Reglas:** R27 (cero doble scrollbar), R29 (header sticky con blur y borde), R30 (offcanvas móvil). API data-driven: `AppSidebar` (`brand`, `groups[]` con items `{title, url, icon, badge?}`, `user`, `userMenuItems[]` incl. separadores; footer = tarjeta de usuario `Avatar` + nombre/email + `ChevronsUpDown` con `DropdownMenu`); `SiteHeader` (`breadcrumbs[]`, `searchLabel`, `onSearchClick`, `actions`; trigger de búsqueda con icono leading y `KbdGroup ⌘K` a la derecha); `ShellLayout` (`sidebarProps`, `headerProps`, `defaultOpen?`, `open?`, `onOpenChange?`, `mobileOpen?`, `onMobileOpenChange?` para el estado inicial/controlado del `SidebarProvider`, `className?` para la raíz — default shell full-viewport; el `main` es columna flex para componer blocks `flex-1`). Defaults retrocompatibles con el comportamiento previo.
- **Checklist:**
  - [ ] Solo `main` y `SidebarContent` hacen scroll.
  - [ ] Breadcrumbs reflejan ruta.
  - [ ] Header mantiene contraste al hacer scroll bajo contenido.
