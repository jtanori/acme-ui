# Contrato: calendar

- **Tipo:** `registry:ui` · **Archivo:** `components/ui/calendar.tsx` · **Deps:** `react-day-picker`, `lucide-react` · **RegDeps:** `utils`, `button`
- **Superficie:** tokens semánticos (`bg-background`, `text-foreground`, `bg-primary`, `bg-accent`, `text-muted-foreground`, `border`); botones de navegación con `buttonVariants` outline/icon; foco visible heredado.
- **API:** `Calendar` = `DayPickerProps` de `react-day-picker` v9 (`mode`, `selected`, `onSelect`, `defaultMonth`, `disabled`, `fromDate`, `toDate`, `numberOfMonths`, `locale`, `classNames`, `components`, etc.) con `showOutsideDays` default `true` y `data-slot="calendar"`.
- **Anatomía:** `[data-slot="calendar"]` en raíz de `DayPicker`; navegación `button_previous`/`button_next` con chevrons `aria-hidden`; `month_caption`/`caption_label`; `month_grid`, `weekdays`, `weekday`, `week`, `day`, `day_button`; estados `selected`, `today`, `outside`, `disabled`, `range_start`, `range_middle`, `range_end`, `hidden`.
- **Recetas:**
  - **Date picker:** `Popover` + `Button` trigger + `Calendar mode="single" selected={date} onSelect={setDate}`; cerrar el popover al seleccionar si el consumidor lo desea.
  - **Date range:** `Calendar mode="range" selected={range} onSelect={setRange}` con `DateRange` del consumidor.
  - **Date-time:** `Calendar mode="single"` + `Input type="time"` (o `Select`) controlado por el consumidor; el valor final y timezone/locale son responsabilidad del consumidor.
- **Reglas:** R1–R2 (tokens semánticos), R5 (estados seleccionados legibles), R7 (`cn()` al final), R15 (z-index de popover si se compone), R30 (responsive). Sin dependencia de Next/router; sin reglas de disponibilidad/reservas/timezone.
- **A11y:** `DayPicker` aporta navegación por teclado (flechas/PageUp/PageDown/Home/End), labels de mes y navegación; los chevrons son decorativos (`aria-hidden`); `labelDayButton` incluye el número visible del día para cumplir WCAG 2.5.3 (label-content-name-mismatch) y puede sobrescribirse vía `labels`; los días fuera de mes usan `text-muted-foreground` sin opacidad para mantener contraste; el consumidor debe asociar label/trigger y devolver foco al cerrar Popover.
- **Checklist:**
  - [ ] Selección simple y rango controladas actualizan el estado del consumidor.
  - [ ] Teclado y foco visible funcionan en días y botones de mes; `disabled`/outside no son seleccionables.
  - [ ] El consumidor provee locale/timezone/formato; el block no inventa fechas ni disponibilidad.
  - [ ] `data-slot="calendar"` presente y sin imports de `next/*`.
