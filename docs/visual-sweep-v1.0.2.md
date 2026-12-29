# Barrido visual y de foco — v1.0.2 (#103)

Evidencia del barrido que #103 pedía antes de v1.1.0: todas las rutas del sitio de
docs en light + dark, con veredicto por ruta y una comprobación medible de WCAG
2.4.7 (foco visible) en **todos** los interactivos, no una muestra.

## Qué se midió

| Dato | Valor |
| --- | --- |
| Rutas | 60 (31 componentes + 8 páginas de bloque + 8 shells de bloque + 4 kitchen sinks + 8 foundations + landing) |
| Capturas | 120 (60 rutas × light/dark) |
| Cargas de página para foco | 120 |
| Interactivos recorridos | **6186** (son dos pasadas: light + dark) |
| De ellos, en la preview interactiva de componentes | 62 |
| **Sin indicador de foco visible** | **0** |
| Con anillo que un contenedor con scroll recortaría | 902 (852 chrome + 50 contenido, **0 en previews**) |

Comando (build de producción ya hecho):

```bash
node scripts/screenshots.mjs                 # todas las rutas → artifacts/screenshots/
node scripts/screenshots.mjs --focus --focus-shots   # veredicto JSON + capturas de hallazgos
node scripts/screenshots.mjs --group kitchen-sink   # un grupo con nombre (ver abajo)
```

(Las cifras de la tabla son de aquel barrido: 60 rutas y 120 capturas. El catálogo
ha crecido desde entonces — hoy son 93 rutas y 186 capturas — y el comando de
arriba captura ya las que haya. Referencia completa: [screenshots.md](./screenshots.md).)

El artefacto oficial se genera en el run manual de `.github/workflows/screenshots.yml`.
Ese workflow acepta `group` (`all` · `landing` · `docs` · `components` · `blocks` ·
`kitchen-sink` · `changed`), `theme` (`both` · `light` · `dark`), `focus` (barrido
WCAG 2.4.7) y `base_ref` (la base contra la que se calcula el grupo `changed`), y
corre sobre cualquier rama sin mergear:

```bash
gh workflow run screenshots.yml --ref <rama> -f group=kitchen-sink -f theme=light
gh run download <run-id> -n screenshots
```

El grupo `changed` mapea el diff contra `base_ref` a las rutas que puede afectar y
se amplía a todas cuando un archivo no se puede atribuir (tokens, temas, el chrome de
docs): preferimos una captura de más a una que falte.

En un sandbox restringido (sin CDN de Playwright) el mismo script corre apuntando al
Chromium de npm: `CHROMIUM_PATH=/tmp/chromium LD_LIBRARY_PATH=… node scripts/screenshots.mjs --focus`.

## Cómo se decide "foco visible" (y por qué se puede confiar)

Por cada interactivo, con modalidad de teclado activa, el script:

1. lee `outline*`, `box-shadow`, `border-color` y `background` **sin** foco,
2. lo enfoca y vuelve a leer,
3. lo declara fallo solo si el navegador dice `:focus-visible` **y** ninguna de esas
   propiedades cambió (WCAG 2.4.7 es sobre foco de teclado; un contenedor que acepta
   foco programático pero no es alcanzable con Tab no es una regresión),
4. calcula la extensión del anillo y la compara con el `border-box` del primer ancestro
   con `overflow: hidden|clip|scroll|auto` para marcar riesgo de recorte (se reporta,
   no se asevera: es una estimación geométrica).

Tres guardas que evitan los falsos verdes y los falsos rojos que este barrido encontró
en sí mismo:

- **`page.evaluate("<fuente>")` devuelve `undefined`** en Playwright cuando le pasas el
  código de una arrow function como *string*. La primera versión del modo foco hacía eso
  y reportaba "0 fallos" sin haber medido nada. Ahora es una función real y, si una página
  tiene interactivos pero 0 sondas, el script **falla** en vez de sonreír.
- **`transition-all` enmascara el anillo.** El trigger de `Tabs` anima `box-shadow`
  durante 150 ms, así que una lectura inmediata ve el anillo en su valor inicial (cero) y
  lo reporta como ausente. El modo foco inyecta `transition: none` antes de medir; sin
  eso, `Tabs` (y cualquier componente con `transition-all`) produce falsos positivos.
- **El tema se fija de verdad.** `colorScheme` solo cambia `prefers-color-scheme`; el
  script además escribe `localStorage.theme` (lo que lee `next-themes`) y **aborta** si la
  clase `dark` de `<html>` no coincide con el tema que dice el nombre del archivo.

## Veredicto por ruta

`focusables` = light + dark. `preview` = cuántos de ellos están dentro de la preview
interactiva. ⚠ = la página superó el tope de 100 interactivos por pasada.

| Ruta | Interactivos | En preview | Sin indicador | Riesgo de recorte |
| --- | --- | --- | --- | --- |
| `/` | 64 | 2 | 0 | 0 |
| `/docs/getting-started` | 60 | 0 | 0 | 8 |
| `/docs/installation` | 72 | 0 | 0 | 12 |
| `/docs/architecture` | 54 | 0 | 0 | 10 |
| `/docs/tokens` | 200 | 0 | 0 | 26 ⚠ |
| `/docs/theming` | 82 | 0 | 0 | 14 |
| `/docs/surfaces` | 114 | 0 | 0 | 22 |
| `/docs/states` | 52 | 0 | 0 | 4 |
| `/docs/rules` | 174 | 0 | 0 | 24 |
| `/docs/components/button` | 188 | 2 | 0 | 22 |
| `/docs/components/spinner` | 128 | 0 | 0 | 18 |
| `/docs/components/input` | 140 | 2 | 0 | 18 |
| `/docs/components/textarea` | 138 | 2 | 0 | 18 |
| `/docs/components/label` | 130 | 2 | 0 | 18 |
| `/docs/components/badge` | 130 | 0 | 0 | 18 |
| `/docs/components/avatar` | 128 | 0 | 0 | 18 |
| `/docs/components/skeleton` | 128 | 0 | 0 | 18 |
| `/docs/components/separator` | 128 | 0 | 0 | 18 |
| `/docs/components/checkbox` | 138 | 2 | 0 | 18 |
| `/docs/components/switch` | 136 | 2 | 0 | 18 |
| `/docs/components/kbd` | 130 | 0 | 0 | 18 |
| `/docs/components/input-group` | 144 | 6 | 0 | 18 |
| `/docs/components/form-field` | 142 | 2 | 0 | 28 |
| `/docs/components/select` | 136 | 2 | 0 | 18 |
| `/docs/components/popover` | 118 | 2 | 0 | 16 |
| `/docs/components/tooltip` | 118 | 2 | 0 | 16 |
| `/docs/components/dialog` | 118 | 2 | 0 | 16 |
| `/docs/components/alert-dialog` | 116 | 2 | 0 | 16 |
| `/docs/components/dropdown-menu` | 118 | 2 | 0 | 20 |
| `/docs/components/sheet` | 118 | 2 | 0 | 16 |
| `/docs/components/sonner` | 116 | 2 | 0 | 16 |
| `/docs/components/breadcrumb` | 122 | 4 | 0 | 16 |
| `/docs/components/card` | 126 | 2 | 0 | 20 |
| `/docs/components/empty` | 122 | 2 | 0 | 20 |
| `/docs/components/error-state` | 132 | 2 | 0 | 16 |
| `/docs/components/data-state` | 120 | 0 | 0 | 18 |
| `/docs/components/table` | 120 | 0 | 0 | 20 |
| `/docs/components/tabs` | 130 | 4 | 0 | 16 |
| `/docs/components/page` | 124 | 4 | 0 | 16 |
| `/docs/components/sidebar` | 124 | 6 | 0 | 20 |
| `/docs/blocks/shell/docs` | 96 | 0 | 0 | 18 |
| `/docs/blocks/shell` | 10 | 0 | 0 | 0 |
| `/docs/blocks/dashboard/docs` | 114 | 0 | 0 | 20 |
| `/docs/blocks/dashboard` | 10 | 0 | 0 | 0 |
| `/docs/blocks/crud/docs` | 96 | 0 | 0 | 18 |
| `/docs/blocks/crud` | 10 | 0 | 0 | 0 |
| `/docs/blocks/master-detail/docs` | 120 | 0 | 0 | 26 |
| `/docs/blocks/master-detail` | 10 | 0 | 0 | 0 |
| `/docs/blocks/three-column/docs` | 114 | 0 | 0 | 24 |
| `/docs/blocks/three-column` | 10 | 0 | 0 | 0 |
| `/docs/blocks/settings/docs` | 120 | 0 | 0 | 22 |
| `/docs/blocks/settings` | 10 | 0 | 0 | 0 |
| `/docs/blocks/auth/docs` | 120 | 0 | 0 | 22 |
| `/docs/blocks/auth` | 10 | 0 | 0 | 0 |
| `/docs/blocks/empty-first/docs` | 96 | 0 | 0 | 22 |
| `/docs/blocks/empty-first` | 10 | 0 | 0 | 0 |
| `/docs/kitchen-sink/foundations` | 66 | 0 | 0 | 12 |
| `/docs/kitchen-sink/forms-actions` | 112 | 0 | 0 | 4 |
| `/docs/kitchen-sink/overlays` | 74 | 0 | 0 | 14 |
| `/docs/kitchen-sink/data-navigation` | 100 | 0 | 0 | 18 |

## Hallazgos

**H1 — Ningún interactivo queda sin indicador de foco.** 0 de 6186.
Incluye checkboxes, switches, tabs (las tres variantes), items de menú y de dropdown,
triggers de dialog/sheet (incluido el botón de cerrar), links de breadcrumb, filas de
tabla, `SidebarMenuButton` y todos los campos. No hace falta abrir issues de foco por
componente: no hay ninguno.

**H2 — Ningún anillo se recorta dentro de las previews de componentes** (62
interactivos de preview, 0 con riesgo). Lo que #78 tocó —`ring-2` + offset en botones/tabs/
close/card, offset-1 en checkbox/switch, halo en campos— se pinta donde debe.

**H3 — Recorte de anillo en contenedores con scroll, sólo en chrome y contenido.**
902 marcas, **0 en previews**, y se separan en dos clases muy distintas:

| clase | cuántas | qué es | ¿defecto? |
| --- | --- | --- | --- |
| bleed horizontal (izq+dcha) | 768 | links del índice "En esta página": `block w-full` dentro de una columna con `overflow: auto` **sin padding lateral**, así que el anillo se sale del *scrollport* y pierde los lados | **sí, permanente**: no se arregla haciendo scroll. Follow-up **#129** |
| bleed horizontal (sólo dcha) | 26 | links largos del índice / grupos del riel que tocan el borde derecho del contenedor | sí, mismo dueño (#129) |
| bleed inferior | 108 | elementos (botones de swatch en `/docs/tokens`, inputs de `form-field`, permalinks de título, paginación) que en el momento de la medición están pegados al borde inferior de `main` o del riel | **probablemente posición**, no estilo: el barrido enfoca el elemento sin hacer scroll hasta él. Requiere re-medir tras centrar el elemento; queda como límite declarado (abajo) |

Ninguna de las 902 es una regresión de la receta de foco de #78: en todos los casos el
anillo **existe** y se pinta; lo que falla es que hay un contenedor que lo recorta por
geometría.

**H4 — El `tablist` de Radix no es una regresión.** Acepta foco programático y no pinta
indicador, pero **no es alcanzable con Tab** (0 de 40 stops reales en `/docs/components/tabs`):
Radix usa roving tabindex y solo los triggers entran en el orden de tabulación. Queda
documentado aquí para que nadie lo "arregle" por error añadiendo un anillo a un
contenedor que el teclado nunca enfoca.

## Límites de este barrido (honestidad sobre lo que no cubre)

- **Un viewport**: 1280×900. No cubre móvil ni el offcanvas del sidebar.
- **Tope de 100 interactivos por página**: 1 ruta lo supera y está marcada ⚠; el resto se
  midió completo.
- **Fuentes**: cuando corre con el Chromium de npm (sandbox) no se extraen las fuentes del
  paquete; el artefacto de CI, con el Chromium de Playwright, es la referencia tipográfica.
- **Sin comparación contra línea base**: esto verifica presencia de indicador y geometría
  del anillo, no diferencias pixel a pixel. Eso sigue siendo un issue aparte, como dice el
  no-alcance de #103.
- **El recorte se estima por geometría**, no por píxeles pintados: por eso H3 se reporta
  como riesgo con números y capturas, no como veredicto binario.
- **No se re-mide tras hacer scroll**: si un elemento está pegado al borde inferior del
  scrollport en el momento de la sonda, su anillo "se recorta" aunque el usuario lo vea
  completo al desplazarse. Los 108 casos de bleed inferior entran en esa categoría y están
  marcados como tales, no como defecto.

## Re-medición #129 — anillo inset en TOC y ScrollArea (2026-12-27)

Evidencia del run manual `screenshots` sobre `fix/129-toc-focus-ring` (commit
`7b8af6c`, `actions/runs/52134748173`, Chromium 161.0.8219.4):

| Dato | Antes (#103) | Después (#129) |
| --- | --- | --- |
| Rutas / page loads | 60 rutas / 120 cargas | 84 rutas / 168 cargas |
| Interactivos recorridos | 6 186 | 9 480 (4 740 por tema) |
| Sin indicador de foco | 0 | **0** |
| Bleed horizontal (izq+dcha / sólo dcha) | 768 + 26 | **0** |
| Bleed inferior (posición de scroll) | 108 | 186 (93 por tema; sólo vertical) |
| Riesgo de recorte en previews de componentes | 0 | **0** |

Cambios verificados:
- links del índice "En esta página" con `focus-visible:ring-inset` en `TableOfContents`;
- viewport de `ScrollArea` con `focus-visible:ring-inset` (sin offset) para que su
  `overflow-hidden` no recorte el anillo;
- botones del visualizador de superficies con foco inset para no rozar el borde del
  contenedor con `overflow: hidden`.

`scripts/screenshots.mjs` se corrigió para medir el anillo real: no cuenta
`outline-width` cuando `outline-style: none`, ignora `box-shadow: inset` y sólo mide
sombras añadidas por el foco (no la elevación `shadow-*` de la línea base). Los 186
casos restantes son bleed inferior por posición de scroll en `main`, la misma categoría
fuera de alcance que documentaba #129.
