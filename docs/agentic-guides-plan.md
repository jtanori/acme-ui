# Experiencia agéntica ACME-UI — plan de diseño y evaluación (#205)

> Estado: propuesta de diseño evaluada. Este documento no implementa cambios de
> producción; trocea la implementación en issues hijos (#208, #209, #210) y se
> coordina con #206 (dogfooding de la landing) y #207 (revisión UI del sidebar).

## 1. Decisiones recomendadas (resumen)

| Decisión | Recomendación |
| --- | --- |
| Punto de entrada agéntico | `/docs/agents` pasa a ser **“Empezar con agentes”** dentro de **Getting Started** en el sidebar. |
| Menú de agentes | Nueva sección **Agentes** en `catalog.json` (generado por `sync-contracts.ts`) con índice de guías, guías por escenario y referencia de prompts/reglas/endpoints. `agents` sale de `ecosystem`. |
| Escenarios | Objetivos de producto en lenguaje natural, **no específicos de stack**: landing, app shell+dashboard, CRUD/admin, settings, auth/onboarding, páginas públicas, formularios, tema/brand, migración incremental, copy/i18n. |
| Guías y prompts | Una fuente canónica tipada de escenarios alimenta guías MDX, prompts copiables, `/llms.txt` y el generador; cada prompt debe ser copiable y suficientemente específico para producir trabajo real. |
| Hero | **Eliminar “Registry en vivo”**. Sustituirlo por un `AgentPromptGenerator` determinista (sin LLM/API keys) construido con componentes propios, con preview + copiar/descargar. |
| Fuente de navegación | `catalog.json` es la fuente del sidebar/búsqueda/prev-next; `meta.json` se mantiene consistente pero no controla el sidebar actual. |
| Frontera con #206/#207 | #210 implementa el generador; #206 integra el dogfooding de la landing y el hero; #207 revisa el look & feel del sidebar sin pisar la IA de #208. |

## 2. Inventario actual y gaps

### 2.1 Activos existentes

- `/docs/agents` (`apps/docs/content/docs/agents.mdx`): overview de descubrimiento, plantillas y flujo recomendado.
- `/llms.txt` (`apps/docs/app/llms.txt/route.ts` + `apps/docs/scripts/sync-llms.ts`): catálogo, reglas R1–R36, tokens, superficies, estados, plantillas y flujo.
- Endpoints: `/r/index.json`, `/r/contracts.json`, `/r/tokens.json`, `/r/rules.json`.
- `/agent/agent-rules.md` y `/agent/prompts/build-page.md`: rutas dinámicas que resuelven la URL del registry en runtime desde `apps/docs/lib/generated/agent-templates.json`.
- `/agent/prompts/discover-tokens.md` y `/agent/prompts/theme.md`: estáticos en `apps/docs/public/agent/prompts/`.
- Navegación docs:
  - `apps/docs/components/docs/sidebar-nav.tsx` construye grupos desde `catalog.json.sections` + `catalog.ecosystem`.
  - `apps/docs/lib/docs-navigation.ts` (prev/next), `apps/docs/components/docs/docs-search.tsx` (⌘K), `apps/docs/components/docs/top-nav.tsx` (breadcrumbs) consumen el mismo catálogo.
  - `apps/docs/content/docs/meta.json` lista páginas, pero **no** alimenta el sidebar actual.
- Homepage: `apps/docs/components/home/landing-page.tsx` muestra a la derecha del hero la card “Registry en vivo” (stats + switch de modo oscuro).

### 2.2 Gaps

1. `/docs/agents` está en `catalog.ecosystem` → aparece bajo **Ecosistema** (colapsado), no en Getting Started.
2. No existe sección **Agentes** con guías/escenarios/prompts; solo una página overview.
3. No hay guías realistas por objetivo de producto (más allá de la receta data-table y la guía i18n).
4. `build-page.md` es genérico y no se compone de una fuente de escenarios; `discover-tokens`/`theme` son estáticos mientras `build-page` es dinámico.
5. No hay generador de prompts en el hero; la card “Registry en vivo” no ayuda a producir trabajo.
6. `/llms.txt` no enlaza de forma completa las guías/recetas relevantes (`data-table`, `i18n`, futuras guías de agentes).

## 3. IA de documentación y sidebar (#208)

### 3.1 Estructura propuesta

1. **Getting Started** (sección existente en `catalogSections`):
   - `Getting started` (`/docs/getting-started`)
   - **`Empezar con agentes`** (`/docs/agents`) ← punto de entrada agéntico
   - `Instalación` (`/docs/installation`)
   - `Arquitectura` (`/docs/architecture`)

2. **Agentes** (nueva sección en `catalog.json`, `id: "agents"`, `label: "Agentes"`, `group: "agents"`):
   - `Guías por escenario` (`/docs/agents/guides`) — índice con tarjetas/lista de escenarios.
   - Guías individuales `/docs/agents/guides/<scenario>` (las del alcance inicial de #209).
   - `Prompts y reglas` (`/docs/agents/prompts`) — cómo copiar/pegar prompts, enlaces a `/agent/agent-rules.md`, `/agent/prompts/*`, `/llms.txt` y endpoints.

3. **Ecosistema**: retirar `agents` del array `ecosystem`; mantener `data-table`, `i18n`, `distribution`, `migration`, `changelog` (evaluar en el futuro si las recetas pasan a un grupo propio, fuera de este alcance).

### 3.2 Implementación de navegación (para #208)

- `apps/docs/scripts/sync-contracts.ts`:
  - añadir el item de Getting Started apuntando a `/docs/agents`;
  - añadir la sección `agents` a `catalogSections` (con items y `count`);
  - quitar `agents` de `ecosystem`.
- `sidebar-nav.tsx`: ya renderiza cualquier `catalog.sections`; verificar `activeGroupKeys`/`initialOpenGroups` para `/docs/agents` y subrutas, y que el grupo `agents` abra en rutas hijas.
- `docs-navigation.ts`: la secuencia prev/next se deriva de `catalog.sections`; comprobar que `/docs/agents` no queda duplicado y que las guías aparecen en orden.
- `docs-search.tsx`: `SEARCH_ITEMS` incluye las nuevas secciones automáticamente; verificar que las guías aparecen con `sectionLabel: "Agentes"`.
- `top-nav.tsx`: breadcrumbs para `group === "agents"` → `Docs / Agentes / <title>` (y caso `/docs/agents` como entrada de Getting Started).
- `meta.json`: actualizar la lista de páginas para coherencia (aunque no sea la fuente del sidebar).
- Enlaces de entrada: `/docs/getting-started`, `/docs/installation`, `/docs/adoption`, README y (cuando #206 lo integre) landing.
- Coordinación #207: #208 no rediseña el look & feel; si #207 cambia el componente visual, #208 solo añade los datos/estructura de catálogo.

## 4. Escenarios, guías y prompts (#209)

### 4.1 Taxonomía inicial (objetivos de producto, sin stack)

| id | Objetivo natural | Bloques/componentes base |
| --- | --- | --- |
| `landing-page` | “Quiero una landing pública con navbar, hero/secciones y footer.” | `navbar`, `footer`, `button`, `card`, `badge` |
| `app-dashboard` | “Quiero una app autenticada con shell, navegación lateral y dashboard.” | `shell`, `dashboard`, `page`, `data-state`, `card` |
| `crud-admin` | “Quiero un admin con tabla, búsqueda, filtros, selección y paginación.” | `crud`, receta `data-table`, `table`, `pagination`, `checkbox`, `dropdown-menu`, `data-state` |
| `settings` | “Quiero una página de configuración con secciones y save bar.” | `settings-layout`, `settings`, `form-field`, `input`, `switch`, `slider` |
| `auth-onboarding` | “Quiero login/registro/recuperación y onboarding.” | `auth` + primitivas de formulario |
| `public-pages` | “Quiero páginas legales, contacto y baja de correos.” | `public-pages` (+ `messages`/copy de #196) |
| `forms-validation` | “Quiero un formulario con validación y estados.” | `form`, `form-field`, `input`, `textarea`, `button`, `alert` |
| `theme-brand` | “Quiero adaptar ACME-UI a mi marca.” | `theme-base`, contrato de tema, `check-theme` |
| `incremental-adoption` | “Quiero adoptar ACME-UI en una app existente.” | pinning, registry, tokens, wrappers |
| `copy-i18n` | “Quiero localizar el copy de mis pantallas.” | `messages` (#196), #199–#203 |

Alcance inicial recomendado para #209: los 6 primeros (`landing-page`, `app-dashboard`, `crud-admin`, `settings`, `auth-onboarding`, `public-pages`); el resto se añade con la misma fuente canónica.

### 4.2 Formato obligatorio de guía

Cada guía `/docs/agents/guides/<scenario>` contiene:

1. **Objetivo y resultado esperado** en lenguaje de producto; cuándo usarla y cuándo no.
2. **Instalación exacta** (`npx shadcn@latest add @acme/...`, `theme-base` si aplica, dependencias transitivas).
3. **Lecturas obligatorias antes de construir**: `/llms.txt`, `/agent/agent-rules.md`, contratos/endpoints concretos, docs de bloques/componentes y recetas relacionadas.
4. **Especificación de la página**: secciones/arquitectura, bloques/componentes recomendados, datos/estado que posee el consumidor, router-neutralidad (`linkComponent`/estado en URL).
5. **Reglas ACME**: tokens semánticos, superficies/z-tiers, estados R19, a11y, R34 (sin editar upstream), copy/i18n (#196) cuando aplique.
6. **Criterios de aceptación verificables** (typecheck/build, estados, teclado/foco, responsive, sin datos/éxito simulados, contraste).
7. **Pitfalls / qué NO hacer** y qué queda fuera de ACME (datos, backend, auth real, lógica de dominio).
8. **Prompt copiable** (mismo contenido en `/agent/prompts/<scenario>.md` o endpoint dinámico), listo para pegar en el agente del usuario.

### 4.3 Rúbrica de precisión de prompts

Un prompt se acepta si, sin que el usuario añada contexto técnico de stack:

- [ ] Declara objetivo, resultado esperado y límites de responsabilidad (consumidor vs ACME).
- [ ] Lista comandos de instalación exactos y lecturas obligatorias (rutas/endpoints/contratos).
- [ ] Describe secciones/estructura y estados (`pending > error > empty > success`) esperados.
- [ ] Fija reglas de tokens/superficies/z-tiers/a11y/R34 y qué no editar.
- [ ] Incluye criterios de aceptación comprobables y pitfalls concretos.
- [ ] No asume un framework/router concreto: pide adaptarse al stack existente del consumidor.
- [ ] No contiene placeholders sin explicar ni instrucciones que dependan de que ACME ejecute código.
- [ ] Se revisa manualmente (no se ejecuta con LLM en ACME); el agente del consumidor lo ejecuta.

### 4.4 Ejemplos de prompts completos

#### Ejemplo A — `landing-page`

```markdown
# Objetivo
Construye una landing page pública para mi producto usando ACME-UI. Debe verse
profesional en claro y oscuro, ser responsive y accesible.

# Antes de empezar
Lee `/llms.txt` y `/agent/agent-rules.md`. Consulta los contratos de
`navbar`, `footer`, `button`, `card` y `badge` en `/r/contracts.json` o en
`/docs/blocks/navbar/docs`, `/docs/blocks/footer/docs`.

# Instalación
npx shadcn@latest add @acme/theme-base
npx shadcn@latest add @acme/navbar @acme/footer @acme/button @acme/card @acme/badge

# Especificación
- Navbar sticky con marca, enlaces de navegación y CTA principal; adapta los
  enlaces a las rutas reales de mi app y usa mi componente de enlace si existe.
- Hero con titular, subtítulo, CTA primaria/secundaria y un bloque visual.
- 3–4 secciones de contenido (features, prueba social o pricing) con `Card`.
- Footer con columnas de enlaces y fila legal; pasa mi marca y contenido real
  (no dejes textos demo de ACME-UI).
- Si mi app ya tiene router, respeta su navegación; no asumas Next.js.

# Reglas
- Solo tokens semánticos (`bg-background`, `bg-card`, `text-foreground`,
  `text-muted-foreground`, `border-border`, etc.); nada de hex/primitivas.
- Superficies Nivel 1 (`Card`) y foco visible; z-tiers del sistema.
- No edites componentes/bloques upstream; personaliza con props, `className`
  y wrappers propios (R34).
- No inventes testimonios, métricas ni logos: usa placeholders claramente
  marcados o datos que yo proporcione.

# Aceptación
- `typecheck` y `build` pasan.
- Navbar móvil abre/cierra con teclado y foco visible.
- Contraste correcto en claro y oscuro; axe sin violaciones en la página.
- Sin textos demo de ACME-UI ni enlaces `#` en CTAs/navegación principal.
```

#### Ejemplo B — `crud-admin`

```markdown
# Objetivo
Construye un panel de administración CRUD para [entidad] con búsqueda, filtro
por estado, selección múltiple, acciones masivas y paginación server-side.

# Antes de empezar
Lee `/llms.txt`, `/agent/agent-rules.md` y `/docs/guides/data-table`.
Consulta los contratos de `crud`, `table`, `pagination`, `checkbox`,
`dropdown-menu`, `data-state`, `alert-dialog` y `empty`.

# Instalación
npx shadcn@latest add @acme/theme-base
npx shadcn@latest add @acme/crud @acme/table @acme/pagination @acme/checkbox @acme/dropdown-menu @acme/data-state @acme/empty @acme/alert-dialog

# Especificación
- Usa `CrudPage` o compón la receta data-table; conecta búsqueda, filtro de
  estado y página a la URL/estado de mi router (no estado local escondido).
- Define un adapter `params -> { rows, total }` que llame a mi API real; no
  uses datos mock ni simules éxito.
- Estados obligatorios en orden: pending (Skeleton con geometría), error
  (`ErrorState` con retry), empty (distinguir sin datos vs sin resultados de
  filtro) y success.
- Selección por IDs, checkbox indeterminate en header, barra de acciones
  masivas real y confirmación destructiva con `AlertDialog`.
- Paginación con `Pagination` y `aria-current`; labels en español salvo que
  pidas copy localizable (`messages`).

# Reglas
- Tokens semánticos y superficies ACME; nada de hex ni clases arbitrarias.
- R19/R20/R26/R28; a11y completa (teclado, foco, aria-labels con nombre).
- No edites componentes/bloques upstream (R34); adapta datos/columnas por props.

# Aceptación
- `typecheck` y `build` pasan; búsqueda/filtro resetean página a 1.
- Empty por filtro ofrece limpiar filtros; empty real ofrece crear.
- La URL refleja `q`, `status` y `page`; recarga/atrás restauran estado.
- axe sin violaciones y foco visible en todos los controles.
```

#### Ejemplo C — `auth-onboarding`

```markdown
# Objetivo
Construye el flujo de acceso de mi app: login, registro, recuperación de
contraseña, verificación y cambio de contraseña, con estados accesibles.

# Antes de empezar
Lee `/llms.txt`, `/agent/agent-rules.md` y el contrato/docs de `auth`
(`/docs/blocks/auth/docs`). Revisa `form-field`, `input`, `input-group`,
`button`, `alert` y `checkbox`.

# Instalación
npx shadcn@latest add @acme/theme-base
npx shadcn@latest add @acme/auth @acme/button @acme/form-field @acme/input @acme/input-group @acme/alert @acme/checkbox

# Especificación
- Usa `AuthBlock` en los modos login/register/recovery/reset-password/
  verification/change-password; conecta `onSubmit` a mi API real.
- Propaga `errors`/`formError` de mi backend y `isPending`; no simules éxito ni
  sesión. `providers` solo si mi backend soporta OAuth (label + icon + onClick).
- Incluye enlaces/recovery/remember-me solo si existen handlers reales; `terms`
  y `legal` con mi contenido legal aprobado.
- Si mi app ya tiene router, respeta su navegación; no asumas Next.js.

# Reglas
- Tokens semánticos y superficies ACME; estados `pending > error > success`.
- Copy por defecto en español; si necesito EN/otro idioma, usa `copy`/`messages`
  y el language switcher de mi app.
- No edites `AuthBlock` upstream (R34); personaliza por props/slots/wrappers.

# Aceptación
- `typecheck` y `build` pasan; cada modo tiene título, descripción y submit
  accesibles; errores anunciados con `role="alert"`; foco visible.
- Contraseñas con toggle accesible; sin credenciales/éxito hardcodeados.
- axe sin violaciones en claro y oscuro; teclado completo.
```

## 5. Generador de prompts en el hero (#210)

### 5.1 Reemplazo de “Registry en vivo”

- Eliminar de `landing-page.tsx` la card derecha con stats/switch; el switch de
  tema ya vive en `ThemeToggle` del navbar.
- El lado derecho del hero muestra `AgentPromptGenerator` (variante compacta),
  construido con componentes propios y tokens.

### 5.2 UX / componentes

- Controles:
  - `Select` de escenario/objetivo (de la fuente canónica; default `landing-page`).
  - `Input` nombre de página/feature (requerido; placeholder p. ej. “Landing de mi producto”).
  - `Textarea` notas opcionales (p. ej. “incluye pricing y FAQ”).
  - Opcional: checkboxes/toggles de bloques/componentes sugeridos si aportan precisión (sin convertirlo en un configurador de stack).
- Salida:
  - Preview markdown en vivo en una superficie `bg-muted/30`/`Card` con scroll
    (`ScrollArea` o `pre` con max-height y foco accesible).
  - `Button` **Copiar prompt** con feedback `aria-live` (“Copiado”) y
    `Button` **Descargar .md**; enlace a `/docs/agents/guides/<scenario>`.
  - Estado vacío/validación si falta nombre de página (el prompt puede usar un
    placeholder explícito o requerir nombre; recomendación: requerir nombre).
- Sin llamadas a red/LLM; composición determinista en cliente a partir de datos
  serializables.
- A11y/responsive: labels asociados, orden de tabulación lógico, foco visible,
  contraste, mobile stacked, light/dark; sin controles muertos.
- Presupuesto: medir `/` con `audit-bundle` (baseline ~229 kB, techo 325 kB);
  el generador debe ser ligero y, si crece, cargarse lazy sin afectar LCP.
  Añadir behavior check de la landing (cambiar escenario, copiar/descargar,
  nombre requerido) y mantener axe 0.

### 5.3 Contrato de datos del escenario (borrador)

```ts
export type AgentScenario = {
  id: string;
  title: string;
  summary: string;
  goal: string;
  whenToUse: string[];
  install: string[];
  reads: string[];
  blocks: string[];
  components: string[];
  sections: string[];
  rules: string[];
  acceptance: string[];
  pitfalls: string[];
  promptTemplate: string; // markdown con {pageName}, {notes}, {registryUrl}
};
```

La fuente canónica se importa en cliente para el generador y se usa en scripts
para generar guías/prompts; no se duplica copy a mano entre sitios.

## 6. Fuente canónica, endpoints y `/llms.txt` (#209)

### 6.1 Fuente única

- Ubicación recomendada: `apps/docs/lib/agent-scenarios.ts` (o JSON/TS en
  `apps/docs/content/agent/`) exportando `AgentScenario[]` tipado y serializable.
- Consumidores:
  1. **Guías MDX**: script de sync (p. ej. `apps/docs/scripts/sync-agent-guides.ts`,
     añadido a `sync:all`) genera/valida `apps/docs/content/docs/agents/guides/*.mdx`
     e índice; se commitea generado o se valida drift (mismo patrón que
     `sync-contracts.ts`).
  2. **Prompts**: endpoint dinámico `/agent/prompts/[scenario]/route.ts` que
     renderiza `promptTemplate` con `registryUrl` runtime y `pageName` placeholder
     (o prompt base sin nombre); preservar URLs existentes:
     `/agent/prompts/build-page.md`, `/agent/prompts/discover-tokens.md`,
     `/agent/prompts/theme.md`. Evaluar unificar `discover-tokens`/`theme` como
     escenarios/plantillas de la misma fuente o mantenerlos como prompts
     auxiliares dinámicos.
  3. **Generador**: importa la misma lista/plantillas en el componente cliente.
  4. **`/llms.txt`**: `sync-llms.ts` añade enlaces a `/docs/agents`,
     `/docs/agents/guides`, `/docs/agents/guides/<id>`, `/docs/guides/data-table`,
     `/docs/guides/i18n` y `/agent/prompts/<id>.md`; actualizar
     `check-docs-routes` para verificar enlaces.
- **Drift check:** script/test que regenera o compara guías/prompts/llms con la
  fuente y falla si hay diferencias; `sync:all` incluye la generación; añadir
  route smoke de `/docs/agents/guides/<id>` y `/agent/prompts/<id>.md`.
- **Prompt build-page actual:** mantener `/agent/prompts/build-page.md` como
  alias/compatibilidad (puede apuntar al escenario genérico o mantenerse
  parametrizado) sin romper URLs existentes.

### 6.2 Actualización de `/docs/agents`

- Convertir `/docs/agents` en “Empezar con agentes”: quickstart de 5 pasos
  (leer `/llms.txt` → elegir escenario/guía → copiar prompt → instalar →
  validar), enlaces a guías, prompts, reglas y endpoints; enlace al generador
  del hero o embed del componente completo si se decide (recomendación: enlace
  al hero + preview de ejemplo para no duplicar bundle).
- Añadir `/docs/agents/guides` (índice) y `/docs/agents/prompts` (referencia de
  reglas/plantillas/endpoints).

## 7. Frontera con otros issues y plan de ejecución

| Issue | Responsabilidad | Orden recomendado |
| --- | --- | --- |
| #208 | IA/sidebar: Getting Started “Empezar con agentes” + sección Agentes + búsqueda/breadcrumbs/prev-next/enlaces | 1 (rápido, desbloquea descubrimiento) |
| #209 | Fuente canónica + guías por escenario + prompts/endpoints + `/llms.txt` + drift checks | 2 (puede empezar con esquema y 6 escenarios) |
| #210 | `AgentPromptGenerator` + reemplazo de “Registry en vivo” en hero + tests/bundle | 3 (consume fuente de #209) |
| #206 | Dogfooding de la landing (navbar/footer/cards/buttons/tokens/counts) e integración del hero | Coordinado: puede avanzar en partes no-hero; integra generador cuando #210 esté listo |
| #207 | Revisión UI/look & feel del sidebar | Coordinado con #208: #208 aporta datos/estructura; #207 define el diseño visual |

Reglas de coordinación: evitar PRs simultáneos sobre `landing-page.tsx` (#206 vs
#210) y sobre `sidebar-nav.tsx` (#207 vs #208); si coinciden, aterrizar primero
la estructura de catálogo (#208) y luego el rediseño visual (#207).

## 8. Riesgos, límites y validación

- **No ejecutamos prompts con LLM**: la calidad se valida con la rúbrica de §4.3
  y revisión manual; el usuario copia y ejecuta en su agente.
- **Sin stack específico**: los prompts no asumen Next/Vite; piden adaptarse al
  stack/router existente del consumidor.
- **Bundle del hero**: medir antes/después; si el generador supera el budget,
  lazy load/compactar antes de relajar el techo (documentar en
  `scripts/bundle-budget.json` con nota si hiciera falta).
- **Drift**: la fuente canónica debe alimentar guías, prompts, llms y generador;
  el drift check evita editar uno sin los otros.
- **Docs-only en #205**: este documento y los issues hijos; la implementación
  llega en #208/#209/#210 y se valida con `pnpm verify` en CI.

## 9. Referencias

- [Adopción](/docs/adoption)
- [Agentes IA](/docs/agents)
- [Guía de copy e i18n](/docs/guides/i18n)
- [Receta data-table](/docs/guides/data-table)
- Issues: #205 (este diseño), #206 (landing), #207 (sidebar UI), #208 (IA/sidebar),
  #209 (guías/prompts/fuente), #210 (generador hero)
