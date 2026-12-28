# Revisión UI del sidebar de documentación (#207)

> Documento de evaluación/diseño. Implementación troceada en #216; coordinar con
> #208 (IA Getting Started/Agentes, ya merged) y #206 (dogfooding/tokens).

## 1. Resumen ejecutivo

El sidebar actual funciona y es accesible en lo básico, pero se percibe **plano**:
todos los grupos comparten el mismo peso visual, cada header lleva un contador
que añade ruido, los ítems son texto muted uniforme y el estado activo es sólo
un tinte de fondo. No hay separación/superficie entre bloques ni un indicador
claro de sección activa.

**Dirección recomendada: “Layered rail”.**

- Contenedor `bg-sidebar` con separación clara respecto al contenido y un
  header de rail sobrio (título/“Docs” + búsqueda ya existente en top-nav).
- Grupos con **header tipográfico** (uppercase `text-xs`, tracking) + chevron
  como control; **sin count pill** por defecto (el conteo es ruido; se puede
  mostrar sólo si aporta contexto en un grupo largo o en el futuro).
- **Separadores** (`border-border/60`) o espaciado consistente entre grupos;
  grupos colapsados no dejan huecos enormes.
- Ítems con densidad clara: `min-h-8`, `px-2.5`, `rounded-md`, texto
  `text-muted-foreground`, hover `bg-accent/60`, foco `ring-2 ring-ring`.
- **Activo con doble señal**: superficie Nivel 1 (`bg-card` + `border-border` +
  `shadow-sm`) o tinte `bg-primary/10` + **barra indicadora** `primary` de 2px a
  la izquierda; texto `text-foreground font-medium` (no sólo color).
- Icono opcional por grupo (no por cada componente) si aporta orientación; evitar
  “icon soup” en 47 componentes.
- `ScrollArea`/scroll con affordance; sticky en desktop; mismo componente en
  `Sheet` móvil.
- Sin tokens nuevos si los existentes alcanzan; si hace falta un token de
  superficie/rail, añadirlo en `globals.css` + contrato/contraste.

## 2. Auditoría del sidebar actual

### 2.1 Estructura actual

- Layout: `apps/docs/app/docs/[[...slug]]/layout.tsx` — `<aside class="hidden w-64 ... border-r border-border bg-sidebar text-sidebar-foreground md:flex">` con scroll interno y `<SidebarNav />`; en móvil se usa `Sheet` con el mismo `SidebarNav`.
- `SidebarNav` (`apps/docs/components/docs/sidebar-nav.tsx`):
  - grupos derivados de `catalog.json.sections` + `ecosystem`;
  - toggle por grupo con `ChevronRight`, label uppercase `text-xs tracking-wider text-muted-foreground`, count pill `rounded-md bg-muted px-2 py-1 font-mono text-xs`;
  - ítems `text-sm text-muted-foreground`, activo `bg-primary/10 text-primary-soft-foreground font-semibold`;
  - estado abierto/cerrado local (sin persistencia), grupo activo se abre al navegar;
  - `aria-expanded`, `aria-controls`, `aria-current` ya presentes.
- `TopNavBar`: barra sticky con breadcrumbs, `DocsSearch` (⌘K), `ThemeToggle`, GitHub; en móvil botón hamburguesa que abre `Sheet` con `SidebarNav`.

### 2.2 Causas concretas de “flatness”

1. **Jerarquía tipográfica mínima:** headers de grupo, ítems y counts compiten en tamaño/color; todo es `text-xs`/`text-sm` muted.
2. **Count pills en todos los grupos:** 9 badges numéricos compiten con los labels y añaden ruido sin ayudar a navegar.
3. **Sin separación entre grupos:** sólo hay margen; no hay separadores ni superficies que agrupen visualmente.
4. **Estado activo débil:** un tinte `bg-primary/10` y texto semibold; sin indicador lateral ni superficie elevada; en listas largas cuesta ubicar la sección.
5. **Sin iconografía/orientación:** sólo chevrons; grupos como “Agentes”, “Bloques SaaS” o “Kitchen Sinks” no tienen pista visual.
6. **Densidad uniforme:** todos los ítems iguales, sin jerarquía para subrutas/guías vs grupos de componentes.
7. **Móvil:** el `Sheet` reutiliza la misma lista plana; sin cabecera/contexto de rail.
8. **Sin affordance de scroll/sticky:** el contenedor hace `overflow-y-auto` sin indicador; en pantallas bajas con muchos grupos abiertos se pierde contexto.

### 2.3 Lo que ya funciona (preservar)

- Controles reales (`button`) con `aria-expanded`/`aria-controls`; grupos colapsables; apertura automática del grupo activo.
- `aria-current="page"` en el ítem activo.
- Focus visible en toggles/ítems (`ring-ring/50`).
- Fuente de navegación única (`catalog.json`) compartida con búsqueda/prev-next/breadcrumbs; #208 ya añadió Getting Started + Agentes.

## 3. Auditoría comparativa

| Referencia | Patrones observados | Qué tomar | Qué evitar |
| --- | --- | --- | --- |
| **shadcn/ui docs** | Sidebar compacto con grupos, búsqueda arriba, estado activo como pill sutil, sin contadores; mucho aire | Densidad compacta, activo claro sin ruido, búsqueda integrada | Exceso de minimalismo sin separación de secciones |
| **Radix UI docs** | Jerarquía tipográfica fuerte, labels de sección pequeños, indentación/nivel, sin badges | Tipografía de grupo vs ítem, separación por espacio | Listas demasiado largas sin colapsar |
| **Next.js / Vercel docs** | Rail sticky, grupos con iconos/chevrons, activo con barra/indicador, separadores, scroll propio | Indicador activo + separadores + sticky | Densidad extrema que perjudica touch |
| **Tailwind CSS docs** | Navegación agrupada con iconos, activo con color/acento, búsqueda y version selector | Iconos de grupo, acento activo | Muchos iconos por ítem (ruido) |
| **Astro Starlight** | Grupos colapsables, labels de sección, borde/indicador activo, buena adaptación móvil | Estructura de grupos y móvil | Estilos por defecto poco “producto” |
| **Mintlify / Fumadocs** | Navegación anidada, iconos, badges opcionales, superficies suaves, búsqueda destacada | Superficies Nivel 1 para activo, badges sólo si aportan | Exceso de badges/contadores |

**Takeaways:**

1. La profundidad visual se consigue con **jerarquía tipográfica + superficies + separadores + indicador activo**, no con más colores o badges.
2. Los **contadores por grupo** no son un patrón común en docs de componentes; eliminarlos reduce ruido.
3. Un **indicador activo compuesto** (superficie + barra + peso) mejora orientación sin depender sólo del color (a11y).
4. **Iconos a nivel de grupo** (pocos, consistentes) ayudan más que iconos por cada ítem.
5. El rail debe ser **sticky con scroll propio** y mantener el mismo lenguaje en `Sheet` móvil.

## 4. Direcciones evaluadas

### Dirección A — Layered rail (recomendada)

- Rail `bg-sidebar` con header de rail (p. ej. “Documentación” + enlace a inicio/agents) y separador.
- Grupos: header con icono 16px + label uppercase + chevron; sin count pill; `Separator` entre grupos o borde superior sutil.
- Ítems: `rounded-md px-2.5 py-2 text-sm text-muted-foreground`; hover `bg-accent/60`; activo `bg-card border border-border shadow-sm text-foreground font-medium` + barra izquierda `bg-primary` de 2px (o `bg-primary/10` + barra).
- Iconos de grupo: `Rocket`/`Sparkles` para Getting Started/Agentes, `Layers` Foundations, `FormInput` Forms, `PanelsTopLeft` Overlays, `Table2` Data, `Blocks` Bloques, `FlaskConical` Kitchen Sinks (lucide, `aria-hidden`, tree-shaken).
- `ScrollArea` o contenedor con `scrollbar-gutter`/padding; sticky; mobile `Sheet` con header propio.
- Resultado: profundidad sin salir de tokens, activo inequívoco, menos ruido.

### Dirección B — Compact typographic

- Sin iconos; sólo jerarquía tipográfica, separadores y activo con barra.
- Más sobria y ligera; menor ganancia de “look & feel” y menos orientación visual.

### Dirección C — Card groups

- Cada grupo como `Card`/superficie Nivel 1 dentro del rail.
- Demasiada elevación/anidamiento en un rail estrecho; peor densidad y contraste; **no recomendada**.

## 5. Especificación recomendada (Dirección A)

### 5.1 Tokens/superficies

- Rail: `bg-sidebar text-sidebar-foreground border-r border-border` (ya existente).
- Activo: `bg-card text-foreground border border-border shadow-sm` (Nivel 1) + indicador `bg-primary`; alternativo accesible `bg-primary/10 text-primary-soft-foreground` + barra `bg-primary` (contraste verificado R5).
- Hover: `bg-accent/60 text-accent-foreground`.
- Separadores: `border-border/60`; labels de grupo `text-muted-foreground`.
- Sin hex/primitivas/arbitrarios; si se añade un token de rail (p. ej. `--sidebar-active`), documentar en contrato/`check:contrast`.

### 5.2 Estructura y medidas

- Ancho desktop: mantener `w-64` (o evaluar `w-72` si los títulos de agentes lo necesitan); padding interno `p-3`; `gap-2`/`gap-3`.
- Group toggle: `min-h-8`, `rounded-md`, icono 16px `aria-hidden`, label `text-xs font-semibold uppercase tracking-wider`, chevron 16px con rotación `data-state`/`aria-expanded`, sin count pill.
- Ítem: `relative flex min-h-8 items-center rounded-md px-2.5 py-1.5 text-sm leading-5`; indentación consistente; activo con `aria-current="page"` y `data-active="true"`.
- Separador entre grupos: `my-2 h-px bg-border/60` o `Separator` (no en todos si el espaciado basta; máximo 1 por grupo).
- Header de rail (opcional): título “Documentación” + enlace “Empezar con agentes” o versión; separador.
- Scroll: `ScrollArea` (primitiva propia) o `overflow-y-auto` con `overscroll-contain`; sticky; padding inferior para no cortar último ítem.
- Mobile: mismo `SidebarNav` dentro de `SheetContent` con header (`SheetTitle` + descripción sr-only) y `onNavigate` cerrando; sin duplicar estilos.

### 5.3 Estados y motion

- Abrir/cerrar grupo: rotación del chevron `transition-transform duration-200 motion-reduce:transition-none`; sin animación de altura compleja (evitar CLS/lag).
- Hover/focus: `transition-colors`; focus visible `ring-2 ring-ring ring-offset-2 ring-offset-background` (o `ring-ring/50` consistente con top-nav).
- Activo: no animar color de forma agresiva; `prefers-reduced-motion` respetado.
- `data-state="open|closed"` en grupo y `data-active` en ítem para tests/estilos.

### 5.4 A11y

- Mantener `aria-expanded`, `aria-controls`, `aria-current="page"`, `aria-label="Navegación de documentación"`.
- Iconos decorativos `aria-hidden="true"`; el nombre accesible del toggle sigue siendo el label visible.
- Activo no depende sólo de color: superficie + borde/barra + peso (WCAG 1.4.1).
- Focus visible en toggles/ítems; orden de tabulación natural; `Esc`/cierre en Sheet móvil.
- Contraste: `text-muted-foreground` sobre `bg-sidebar` y activo `text-foreground` sobre `bg-card` ≥ R5; verificar light/dark.
- Touch targets ≥ 32px (`min-h-8`).

### 5.5 Bundle/rendimiento

- `SidebarNav` ya es cliente; iconos lucide tree-shaken (~pocos KB), sin dependencias nuevas.
- Evitar renderizar iconos/JS extra por cada uno de los 47 componentes.
- Medir `/docs/components/button` y `/` con `audit-bundle`; si crece el chunk compartido, documentar excepción en `scripts/bundle-budget.json` con nota (patrón actual).

## 6. Plan de implementación (#216)

1. **Refactor `SidebarNav` + layout**: tokens/estructura de Dirección A, sin count pills, iconos de grupo, separadores, activo compuesto, `ScrollArea`, estados `data-*`; actualizar layout `aside` y Sheet móvil.
2. **Tests/gates**: actualizar `scripts/check-docs-routes.mjs` (grupos/toggles/aria-current/estructura; el contador de grupos sigue en 9); behavior check de navegación/colapso/activo si aplica; axe/light+dark en CI; capturas o descripción visual mobile/desktop (definition-of-done).
3. **Medición**: bundle antes/después; `check:tokens`/`check:contrast`/`check:drift`; `pnpm verify` en CI.
4. **Coordinación**: no tocar contenido/IA de #208; reutilizar tokens/patrones de #206; si se necesita un token nuevo, contrato + contraste en PR separado/acordado.

## 7. Criterios de aceptación (para #216)

- [ ] Sidebar implementa Dirección A con jerarquía/superficies/separadores/activo compuesto y sin count pills ruidosos.
- [ ] Desktop + Sheet móvil consistentes, sticky/scroll correctos, light/dark.
- [ ] a11y preservada/mejorada: roles/aria/foco/teclado/contraste; axe 0.
- [ ] Sin clases arbitrarias/hex; tokens/contratos coherentes; bundle dentro de presupuesto o excepción documentada.
- [ ] Route smoke/behavior y `pnpm verify` en verde en CI.
