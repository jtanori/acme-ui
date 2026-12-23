# Contrato: crud
- **Tipo:** `registry:block` · **Archivos:** `blocks/crud/{page,users-table}.tsx` · **RegDeps:** `page`, `table`, `data-state`, `button`, `input`, `dropdown-menu`, `alert-dialog`, `empty`, `badge`, `checkbox`, `separator`
- **Estructura:** `PageContainer > PageHeader + Toolbar(búsqueda + filtros en URL) + Table(con DataState + paginación) + BulkActionBar(flotante Nivel 2 bottom-center) + AlertDialog(confirmación destructiva)`.
- **Reglas:** R19 (máquina de estados completa), R20 (Empty dual: sin datos → CTA crear; sin resultados de filtro → CTA limpiar filtros), R26 (filtros/búsqueda/página en URL), R28, R30 (toolbar overflow y adaptación móvil).
- **Checklist:**
  - [ ] Selección múltiple con `Checkbox` indeterminate en header de tabla.
  - [ ] Bulk bar flota sin provocar layout shift.
  - [ ] Borrar exige confirmación en `AlertDialog`.
