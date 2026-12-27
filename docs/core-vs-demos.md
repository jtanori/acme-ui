# Qué está en core y qué solo en los demos (#111)

Auditoría estática re-verificada sobre `main` (`011589e`, posterior a #147/#148/#149/#150/#160/#112). Objetivo: que ningún control visible de un demo sea un no-op, y distinguir la capacidad de core de la composición/consumer-owned.

## Criterio de demo funcional

Todo control visible de un demo debe: (a) hacer algo observable, (b) estar etiquetado como solo-demo, o (c) no renderizarse. No hay éxito, sesión, OAuth ni envíos simulados dentro de componentes/bloques de `packages/registry`.

## Matriz de capacidades

| Área | Capacidad | Estado en core | Estado en demo / decisión |
| --- | --- | --- | --- |
| Shell | Layout `h-svh`, scroll solo en `main`/`SidebarContent` | Sí (`shell/layout`, R27) | Correcto |
| Shell | Navegación router-neutral | Sí: `linkComponent` en `ShellLayout`/`AppSidebar`/`SiteHeader` y `activePath`/`pathname` (#147) | El demo inyecta un `linkComponent` que registra la navegación en `[data-shell-action]` sin salir del iframe |
| Shell | Colapso sidebar + estado del trigger | Sí: `SidebarProvider` (cookie/⌘B), `SidebarTrigger` con `aria-expanded`/`aria-controls`/`data-state`/título (#112) | Correcto; el demo usa el estado no controlado |
| Shell | Búsqueda ⌘K | **No hay command palette en core** | El demo pasa `onSearchClick` y registra "Abrir búsqueda"; `SiteHeader` sólo renderiza el trigger si existe handler. Un consumidor que quiera paleta real compone `Dialog` + `Command` (fuera de alcance de #111) |
| Shell | Menú de usuario | Sí: `userMenuItems[]` con `onSelect`; si no hay items accionables el footer queda estático (sin botón muerto) | El demo pasa `Ajustes`/`Cerrar sesión` y registra la acción |
| CRUD | Búsqueda, filtro, paginación, retry | Sí (`CrudPage` adapter; URL state en wrapper demo) | Correcto |
| CRUD | Selección, borrar y archivar | Sí: `onDeleteSelected`/`onArchiveSelected` | `UsersTable` actualiza estado local; archivar cambia a inactivo |
| Dashboard / Empty-first / Master-detail / Three-column | Acciones y retry | Sí (callbacks/R19) | Cableados y observables |
| Settings | Guardar/descartar | Sí: `SettingsBlock` + `SettingsLayout` (#150) | `onSave` async con loading; el demo registra "Cambios guardados" |
| Settings | Eliminar workspace, avatar | Sí: `onDelete`, `onAvatarChange`, `onAvatarRemove` | El demo registra cada acción en `[data-settings-action]`; eliminar exige confirmación `AlertDialog` |
| Auth | Login, registro, recovery, reset, verificación, cambio de contraseña | Sí: `AuthBlock` con modos/slots/callbacks (#160) | Demo de pantallas con estados consumer-owned; forgot navega a recovery y registra acciones |
| Auth | Proveedores OAuth | Sí: `providers[].onClick`; sólo se renderizan con handler | El demo usa iconos genéricos y registra "OAuth GitHub/Google (demo)"; OAuth real/iconos de marca quedan fuera (FU1) |
| Primitivas UI | Comportamiento de teclado/foco/ARIA | Sí: componentes Radix/CVA del registry, sin handlers vacíos | Demos de componente; `ErrorState` retry registra `[data-error-retry]`; Empty/DataState/etc. con estado local |
| Docs chrome | Colapso del rail de docs | No es un bloque de app: el rail usa grupos colapsables (#63) | Decisión: mantener grupos colapsables en docs; no montar el colapso del `Sidebar` de app en el chrome de docs |

## Huecos y decisiones

- **Command palette core:** se mantiene como composición del consumidor (`Dialog` + `Command` ya existen); no se añade una primitiva nueva en #111. El affordance del shell queda condicionado a `onSearchClick` y el demo lo hace observable.
- **Docs rail:** sin cambio; el modelo de chrome (grupos) y el modelo de app (`Sidebar` colapsable) son distintos a propósito.
- **OAuth/iconos de marca:** assets del consumidor; nunca se incluyen en el bundle de ACME.
- **Controles sin handler:** `SiteHeader` no renderiza búsqueda sin `onSearchClick`; `AppSidebar` no renderiza menú sin items accionables; `ErrorState` no renderiza retry sin `onRetry`; `AuthBlock` filtra providers sin `onClick` y forgot sin handler/href.

## Verificación

- `rg -U "=>\\s*\\{\\s*\\}"` sobre `packages/registry` y `apps/docs/components/{block-demos,demos}`: 0 handlers vacíos.
- `scripts/audit-block-behavior.mjs`: cubre shell (link/búsqueda/menú de usuario), settings (avatar/eliminar), auth (providers/forgot/estados), error-state retry y los checks existentes de CRUD/settings-layout/public-pages.
- `pnpm verify` en CI: typecheck, route smoke, a11y axe, bundle, drift, counts.
