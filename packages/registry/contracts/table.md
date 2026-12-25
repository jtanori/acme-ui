# Contrato: table
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/table.tsx` · **RegDeps:** `utils`
- **Superficie:** **Nivel 1** (`rounded-xl border` en el contenedor scroll `table-container`).
- **API:** `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`.
- **Anatomía:** `data-slot="table-container"` (`overflow-auto rounded-xl border`) > `table` > `table-header` (sin fondo; `border-b` y sin hover en filas) + `table-body` > `table-row` (`hover:bg-muted/50 data-[state=selected]:bg-muted`), `table-footer` (sin fondo, `border-t`). `table-head`: `text-sm font-medium text-muted-foreground` sentence-case (sin uppercase/tracking); badges de estado en celdas con variantes `*Soft` de `Badge`.
- **Estados:** Soporta las 4 recetas en `tbody`: skeleton rows con misma geometría (R24), `ErrorState` con `colSpan` total + `border-0`, `Empty` con `colSpan` total + `border-0`, filas llenas.
- **Checklist:**
  - [ ] Scroll horizontal limpio en pantallas estrechas.
  - [ ] `data-[state=selected]` resalta filas seleccionadas.
  - [ ] Última fila sin doble borde inferior.
