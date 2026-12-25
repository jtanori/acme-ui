# Contrato: sidebar
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/sidebar.tsx` · **Deps:** `@radix-ui/react-slot`, `class-variance-authority`, `lucide-react` · **RegDeps:** `utils`, `button`, `tooltip`, `separator`
- **Superficie:** Desktop = tokens `--sidebar-*` (`z-(--z-sticky)`; `--sidebar-accent` = `var(--accent)`, `--sidebar-accent-foreground` = `var(--primary-soft-foreground)` — el nav activo/hover usa el par accent semántico, no un neutro); Móvil = offcanvas **Nivel 3** (`z-(--z-modal)` + scrim adaptativo).
- **API:** `SidebarProvider` (`defaultOpen`), `useSidebar`, `Sidebar`, `SidebarHeader`, `SidebarContent`, `SidebarFooter`, `SidebarGroup`, `SidebarGroupLabel`, `SidebarMenu`, `SidebarMenuItem`, `SidebarMenuButton` (`asChild`, `isActive`, `tooltip`), `SidebarTrigger`, `SidebarInset`.
- **Anatomía:** `data-slot="sidebar-*"`, `data-state="expanded|collapsed"`, `data-active="true"`; `sidebar-group-label`: `text-xs font-medium uppercase tracking-wide text-muted-foreground` (oculto en colapsado).
- **Comportamiento:** Colapsa de `--sidebar-width` (16rem) a `--sidebar-width-icon` (3.5rem); persiste en cookie `sidebar_state`; atajo `⌘B`/`Ctrl+B`; colapsado en desktop muestra `tooltip` Nivel 2 a la derecha.
- **Checklist:**
  - [ ] `⌘B` alterna y sobrevive reload.
  - [ ] Sin scroll en `body` (R27).
  - [ ] Offcanvas en `<768px` (R30).
