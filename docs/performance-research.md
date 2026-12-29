# Performance research — ACME-UI (#192)

> Investigación/análisis sin cambios de producción. Baseline reproducible con
> `node scripts/measure-performance.mjs` (estático, sin build pesado) y métricas
> de bundle del gate CI (`pnpm verify`). Stack verificado: Next `16.5.3`,
> React `19.2.0`, Tailwind v4, registry copy-in shadcn-compatible.

## 1. Baseline y límites del entorno

- **Gate de bundle (CI, post #202/#226):** landing `/` ~257.6 kB JS gzip; páginas
  de docs base ~329.5–330 kB JS gzip; peor ruta ~350.8 kB (`/docs/components/calendar`);
  CSS compartido ~15.8 kB gzip; techo default actual `331 kB` en
  `scripts/bundle-budget.json` con 18 excepciones por ruta (mayoría ~1–6 kB por
  preview/demos lazy). El suelo de Next + chrome de docs (~323 kB) sigue siendo
  el límite dominante; no se puede bajar a ≤260 kB sin cambiar el modelo de docs.
- **Actualización post #221 (rama del pase de coherencia visual):** el suelo de
  las páginas de docs baja a **~287 kB JS gzip** y el techo default de
  `scripts/bundle-budget.json` baja de `331 kB` a `290 kB`. La causa: el
  catálogo de contratos (`apps/docs/lib/generated/contracts.json`, ~235 kB
  crudo) lo importaban tres componentes `"use client"`, así que viajava entero
  al navegador en cada ruta de docs; ahora se resuelve en el servidor y se
  pasa por props (`apps/docs/lib/contracts.ts`). Cada ruta pierde ~41 kB gzip.
  El suelo que queda (~287 kB) es ya, prácticamente, Next + chrome de docs, así
  que el objetivo de ≤260 kB sigue dependiendo del modelo de docs, no de este
  catálogo. El `/r/contracts.json` publicado crece 43,628 → 44,567 B gzip por el
  texto nuevo de contratos (toggle, toggle-group, button, label, slider,
  form-field).
- **Medición local (script estático):**
  - Docs: 388 archivos fuente, 136 con `"use client"`; 32.2% de bytes en módulos
    cliente (684,965 de 2,128,668 bytes). Mayores módulos cliente: `demos/index.tsx`
    (39.4 kB), `block-demos/index.tsx` (28.3 kB), bloques crud/auth/settings,
    `landing-page.tsx` (17.2 kB), `data-table-demo.tsx` (16.8 kB).
  - Artefactos generados (gzip pretty): `catalog.json` 4,673 B,
    `contracts.json` 43,628 B, `tokens.json` 1,384 B, `rules.json` 1,368 B;
    `/r/index.json` 4,499 B; `/r/contracts.json` 43,628 B.
  - Registry copy-in: 47 UI + 12 bloques; media gzip por item UI ~1.0 kB (max
    `combobox` 5,052 B), bloques ~3.1 kB (max `crud` 5,955 B).
  - Closures de instalación (gzip de fuentes + deps registry): `button` 1,623 B
    (3 items), `dialog` 1,497 B (2), `combobox` 5,861 B (4), `public-pages`
    5,237 B (8), `dashboard` 9,205 B (14), `settings` 11,344 B (19), `shell`
    11,381 B (13), `crud` 12,523 B (18).
- **Límites:** no se ejecutó build/Playwright local (política `.agent-local.md`);
  RSC/Flight payload, LCP/CLS/INP, build time y memoria no están medidos en este
  documento y son el primer spike pendiente. Baseline CI puede variar ±0.2 kB
  por chunks hash.

## 2. Matriz priorizada (técnica → aplicabilidad → decisión)

| Técnica | Ámbito | Impacto esperado | Esfuerzo/Riesgo | Evidencia / decisión |
| --- | --- | --- | --- | --- |
| Minimizar `'use client'` y mover fronteras a hojas | Docs | Medio | Medio/Medio | **Spike/adoptar incremental**: 136/388 archivos cliente; revisar componentes grandes y props serializadas (catálogo/contratos) por RSC. |
| Medir RSC payload/Flight y HTML por ruta | Docs | Medio (visibilidad) | Bajo/Bajo | **Adoptar en CI**: añadir captura de HTML/RSC payload y LCP/CLS/INP a `audit-bundle`/spike; hoy no medido. |
| `next/dynamic`/lazy selectivo | Docs | Alto (ya aplicado) | Bajo/Bajo | **Adoptado** (#134/#157/#199): demos, recetas y fixtures lazy; mantener patrón; no hay ganancia fácil adicional sin granularidad por ruta. |
| Caché HTTP / CDN `/r/*` + headers | Registry/docs | Medio | Bajo/Bajo | `/r/*` ya sirve `max-age=3600, s-maxage=86400, stale-while-revalidate=604800`; estáticos hashed de Next inmutables; sin cambio requerido. |
| SSG/ISR/PPR y `connection()` en docs | Docs | Medio | Medio/Alto | **Spike**: páginas de docs usan `connection()` para resolver URL runtime; evaluar PPR/ISR real en Next 16.5.3 antes de asumir; no cambiar rendering a ciegas. |
| `next/image` | Docs | Nulo hoy | Bajo/Bajo | **No-go actual**: no hay imágenes raster reales; hero usa gradiente CSS/tokens. Reevaluar si se añaden imágenes. |
| `next/font` / self-host / subsetting | Docs | Bajo/Nulo | Bajo/Bajo | No hay fuentes web custom cargadas vía CSS externo; si se añade tipografía propia, usar `next/font` y medir CLS. |
| `next/script` / third-party | Docs | Nulo | Bajo/Bajo | Sin scripts de terceros; mantener política de no añadirlos sin justificación. |
| React Compiler | Docs/registry | Bajo/Medio | Medio/Alto | **Spike en rama**: no está instalado/habilitado (`next 16.5.3`, `react 19.2.0`, `next.config.ts` solo MDX/headers/standalone); requiere medir build y bundle antes de adoptar. |
| Tree-shaking/imports nombrados/lucide | Docs/registry | Bajo | Bajo/Bajo | Imports nombrados y lucide tree-shaken; presupuesto por ruta ya vigila regresiones. `sideEffects`/`#__PURE__` sin ganancia medible hoy. |
| Exports por subpath / `preserveModules` / `sideEffects` npm | Futura librería | N/A hoy | Alto | **No-go hoy**: el modelo es copy-in; solo aplica si se publica paquete npm real. |
| Sass/CSS-in-JS/vanilla-extract/Panda | Docs | Negativo | Alto | **No-go**: Tailwind v4 static CSS (~15.8 kB gzip) y tokens; migrar no compra bytes y rompe R1–R36. |
| `content-visibility`/containment | Docs | Bajo | Bajo/Medio | **Spike opcional** en listas/feed largos; medir paint/LCP antes/después; no aplicar a todo. |
| Virtualización de listas | Docs | Nulo hoy | Medio | **No-go actual**: tablas/feeds demo pequeños (data-table 23 filas); reevaluar si crece un caso real. |
| React 19 `useDeferredValue`/`useTransition`/perfilado | Docs | Bajo | Bajo/Bajo | Mantener como herramienta si interacciones (filtros/sandbox) muestran jank; medir INP con Performance panel. |
| Web Workers | Docs/UI | Nulo hoy | Medio/Alto | **No-go actual**: sin cómputo >16 ms real (mock 23 filas); reevaluar si hay parsing/filtros grandes. |
| WebGPU/Canvas2D | Docs | Nulo | Alto | **No-go**: charts demo son CSS/SVG; WebGPU sin caso real en UI primitiva. |
| Rust/Wasm/WasmGC/SIMD | Docs/registry | Nulo | Alto | **No-go** para UI/DOM; solo evaluar cargas CPU-bound (parsing/cripto/datasets) con `.wasm` lazy + fallback y medición. |
| Rust en tooling/build | Repo | Bajo/Incierto | Alto | **No-go ahora**: CI/repo pequeño; no hay cuello de botella medido que justifique toolchain extra. |
| Speculation Rules / prefetch selectivo | Docs | Bajo/Medio | Medio | **Spike opcional** con tráfico real; riesgo de prefetch desperdiciado; medir aciertos/bytes. |
| Budget por componente/consumer | Registry | Medio | Bajo/Bajo | **Spike**: medir closure gzip y publicar/validar presupuestos (ver §3.2). |
| Umbrales framework floor separados | Docs | Medio | Bajo/Bajo | **Adoptar**: budgets ya miden por ruta pero conviene separar floor de app code al documentar/ajustar. |

## 3. Spikes aislados (medición antes/después)

### 3.1 Payload de artefactos `/r/*` — minificado vs pretty

Script `scripts/measure-performance.mjs`; resultado medido (gzip level 9):

| Artefacto | Pretty gzip | Minificado gzip | Diferencia |
| --- | ---: | ---: | ---: |
| `/r/contracts.json` | 43,628 B | 42,891 B | -737 B |
| `/r/index.json` | 4,499 B | 4,353 B | -146 B |
| `/r/tokens.json` | 1,384 B | 1,344 B | -40 B |
| `/r/rules.json` | 1,368 B | 1,338 B | -30 B |
| `catalog.json` | 4,673 B | 4,424 B | -249 B |

**Decisión:** ganancia <2% gzip; **no** justifica cambiar generación/legibilidad
de artefactos ahora. Guardar como medición; si `/r/contracts.json` crece mucho,
evaluar partición por item/contract endpoint en vez de minificar.

### 3.2 Budget de componente/consumer (closure gzip)

Medido sobre fuentes del registry + `registryDependencies` transitivas:
`button` 1,623 B / 3 items; `dialog` 1,497 B / 2; `combobox` 5,861 B / 4;
`public-pages` 5,237 B / 8; `dashboard` 9,205 B / 14; `settings` 11,344 B / 19;
`shell` 11,381 B / 13; `crud` 12,523 B / 18.

**Antes:** solo existe presupuesto de rutas de docs, no de lo que instala un
consumidor. **Después propuesto:** publicar una tabla de referencia y un check
`audit-registry-budget` (warning/CI) con umbrales iniciales p. ej. UI ≤6 kB
gzip por closure, bloques ≤13 kB, revisando excepciones con nota. No bloquea
copy-in actual; spike de bajo riesgo para un issue hijo.

### 3.3 Frontera cliente/RSC (estático)

**Antes:** 136/388 archivos `"use client"` (32.2% bytes); mayores módulos
cliente listados en §1. No se pudo medir RSC payload sin build/CI instrumentado.
**Después propuesto (spike):** añadir medición de HTML/RSC payload y tamaño de
props serializadas en `/docs/components/button`, `/docs/guides/i18n` y `/`;
candidatos a revisar: `PageEnhancements`/fixtures, demos grandes, `catalog.json`
importado por varios client components. Gate medible: no aumentar JS/RSC payload
de la ruta y reducir módulos cliente sin romper axe/route smoke.

## 4. Evaluación explícita de las sugerencias recibidas

- **RSC / Server Components / Flight:** dirección correcta; hoy sólo hay conteo
  estático y no métrica Flight. Acción: spike de instrumentación + revisión de
  fronteras; no reescribir componentes a ciegas.
- **`next/image`, `next/font`, `next/script`:** sin caso actual (sin imágenes
  raster, fuentes web ni terceros); no-op documentado y adopción si aparecen.
- **`sideEffects`, exports por subpath, `preserveModules`, `#__PURE__`:** no
  aplican al modelo copy-in; solo futura librería npm; no añadir tooling ahora.
- **React 19 APIs / React Compiler:** APIs estables disponibles para medir; React
  Compiler no instalado/configurado; spike aislado con medición de build/bundle.
- **Workers / WebGPU / Wasm / WasmGC / Rust:** sin carga CPU-bound real ni caso
  gráfico; no-go razonado; no añadir complejidad/runtime.
- **`size-limit`/presupuestos:** el gate `audit-bundle` ya mide gzip real por ruta
  en Chromium; extender a closure de registry (spike §3.2) en vez de duplicar con
  otra herramienta.
- **CSS estático vs CSS-in-JS:** Tailwind v4 static + tokens ya cumple; migrar a
  vanilla-extract/Panda sería coste alto sin beneficio medido → no-go.

## 5. Issues hijos concretos propuestos

1. **[Perf] Instrumentar baseline RSC/HTML/LCP/CLS/INP/build en CI** — añadir
   métricas reproducibles al pipeline (sin tocar UI); gates: baseline publicado y
   comparación antes/después por PR de performance.
2. **[Perf] Auditar fronteras RSC y payload cliente de docs** — revisar mayores
   módulos cliente (`PageEnhancements`, demos/fixtures, import de catálogo);
   gate: reducir bytes cliente/RSC medidos sin regresiones axe/bundle.
3. **[Perf] Presupuesto de bytes por componente/bloque y closure de instalación**
   — script/tabla con umbrales iniciales de §3.2; gate: warning/CI y excepciones
   documentadas.
4. **[Perf] Evaluar caching/rendering docs (PPR/ISR/headers) y React Compiler en
   rama aislada** — medir build/bundle/SSR antes de decidir; no-go si no hay
   ganancia medible.
5. **[Perf] Advanced runtime (Workers/Wasm/WebGPU) — criterios de entrada** —
   solo si aparece un workload real >16 ms o gráfico intensivo; hoy no-go
   documentado, sin issue de implementación.

## 6. No-go documentados

- Paquete npm/subpath exports/`preserveModules` mientras el producto sea copy-in.
- Migración Tailwind → CSS-in-JS/vanilla-extract/Panda.
- Wasm/WebGPU/Workers en componentes sin caso medido.
- `next/image`/`next/font`/`next/script` sin activos/terceros reales.
- Subir presupuestos de bundle sin explicar qué bytes compran.

## 7. Reproducir

```bash
node scripts/measure-performance.mjs          # resumen
node scripts/measure-performance.mjs --json   # reporte machine-readable
```

Medición de bundle real: `node scripts/audit-bundle.mjs --json bundle-report.json`
tras `pnpm --filter docs build` (CI). Este documento no modifica componentes,
tokens ni registry.
