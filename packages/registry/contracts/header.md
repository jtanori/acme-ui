# Contrato: header
- **Tipo:** `registry:block` · **Archivos:** `blocks/header/page.tsx` · **Deps:** `lucide-react` · **RegDeps:** `avatar`, `badge`, `breadcrumb`, `button`, `dropdown-menu`, `kbd`
- **Estructura:** `<header data-slot="app-header">` de 56 px en `flex`, sticky con `z-(--z-header)` y blur: disparador del sidebar (`lg:hidden`), `Breadcrumb`, y a la derecha buscador (botón + `Kbd` del atajo), notificaciones (`DropdownMenu` con `Badge` contador) y menú de cuenta (`Avatar` + `DropdownMenu`).
- **Reglas:** R15, R29, R30. Vive en el layout de la app **una sola vez**: no es el navbar de marketing (block `navbar`) ni el `PageHeader` de una página (componente `page`, que va dentro del contenido).
- **A11y:** El `<header>` es el landmark `banner` (uno solo por página). Las migas usan el componente `breadcrumb` (`aria-current="page"` en el último elemento). Cada botón-icono tiene `aria-label` explícito ("Abrir navegación", "Buscar", "Notificaciones", "Cuenta de {nombre}"): nunca un icono como único nombre. El contador de notificaciones es un `Badge` dentro del disparador, así que el número llega por el nombre accesible del botón y no como texto suelto.
- **Checklist:**
  - [ ] `onOpenSidebar` y `onOpenSearch` conectan con el sidebar y el `CommandDialog` de la app; sin ellos los botones siguen siendo enfocables y anunciados.
  - [ ] Las migas se actualizan por ruta; el último elemento no es enlace (`aria-current="page"`).
  - [ ] El menú de cuenta se abre con teclado y cierra con `Esc` devolviendo el foco.
  - [ ] El header no tapa el contenido: el layout reserva su altura (sticky, no fixed).
