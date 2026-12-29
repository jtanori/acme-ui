# ACME-UI · Design System Specification

> **contractsVersion:** 3.0.0
> **Esquema:** shadcn registry v1 (compatible)
> **Estado:** estable · **Temas:** light + dark
> Este documento es la fuente de verdad. Si el código contradice la spec, el código está mal.

---

## 0. Cómo leer este documento

- **R1–R36** son reglas inviolables. Un componente que las viola es un bug.
- **`contracts/<nombre>.md`** define cada componente (API, anatomía, estados, checklist).
- **`tokens/globals.css`** es la fuente de verdad visual. Ningún valor visual vive en otro sitio.
- Audiencia dual: humanos (decisiones) y agentes de código (generación/verificación).

---

## 1. Filosofía

1. **Los componentes son código copiado, no dependencia.** El consumidor es dueño del fuente; la spec es dueña del contrato.
2. **El theming vive en tokens semánticos.** Los componentes nunca conocen colores.
3. **Los estados son ciudadanos de primera clase.** Un componente sin estados definidos está incompleto.
4. **La accesibilidad se hereda, no se recuerda.** El wiring ARIA vive en las moléculas.
5. **La composición vence a la configuración.** Subcomponentes con `data-slot`, no props monolíticas.
6. **El comportamiento es headless.** Radix (o equivalente) resuelve teclado, foco y roles.
7. **La spec es machine-readable.** Contratos + registry = instalable por CLI y generable por agentes.

---

## 2. Arquitectura en capas

```
┌─────────────────────────────────────────────┐
│ Arquetipos  (blocks: shell, crud, auth…)    │
│ Componentes (ui/: átomos → organismos)      │
│ Tokens semánticos (Capa 2 · el contrato)    │
│ Primitivos (Capa 1 · paleta OKLCH cruda)    │
│ Core (headless + CVA + cn() + asChild)      │
└─────────────────────────────────────────────┘
```

**Dependencia estricta descendente.** Los primitivos jamás se usan en componentes (R1).

---

## 3. Capa 0 — Core

**Stack:** Tailwind v4 · Radix UI · CVA · `clsx` + `tailwind-merge` · React 19 · TypeScript.

**Patrón canónico de componente (6 piezas):**

1. `cva()` — variantes declaradas como data, nunca condicionales
2. `React.forwardRef` — el ref llega al DOM real
3. `{...props}` — spread de props nativas siempre
4. `cn()` — `className` del consumidor mergea **al final** y gana (R7)
5. `data-slot` — hook estable en cada subcomponente (R11)
6. `asChild` — polimorfismo vía `Slot` cuando el componente puede cambiar de etiqueta

**Anti-patrones prohibidos:** hex en componentes · props de color (`color="red"`) · clases sueltas para estados · z-index ad-hoc · `bg-black` hardcodeado.

---

## 4. Tokens

### 4.1 Capa 1 · Primitivos (paleta cruda, OKLCH)

- Escala neutra `--neutral-0…950` (croma 0) + acentos `--{red,amber,green,blue,indigo}-{400,500,600}`
- `--radius: 0.75rem` — todo el sistema deriva: `xs=4px · sm=-6px · md=-4px · lg=base · xl=+4px` → escala **4 / 6 / 8 / 12 / 16 px** (chip / control pequeño / control / superficie / contenedor). El radio baja un paso por nivel de anidamiento: chip 4-6, control 8, superficie 12, contenedor 16.
- ⚠️ Prohibido usarlos en componentes (R1)

### 4.2 Capa 2 · Tokens semánticos (el contrato)

| Grupo | Tokens |
|---|---|
| Base | `background` `foreground` |
| Superficies (R2: par `-foreground`) | `card` `popover` `primary` `secondary` `muted` `accent` |
| Estado | `destructive` `success` `warning` `info` (+ `-foreground`) |
| Estructurales | `border` `input` `ring` `scrim` (velo oscuro Nivel 3: 60% light · 70% dark) |
| Datos | `chart-1…5` |
| Shell | `sidebar(-foreground, -primary, -accent, -border, -ring…)` |
| Elevación (R18) | `shadow-sm/md/lg/xl` (valores por tema; dark = negro denso) |
| Motion | `duration-fast/base/slow` · `ease-default/out-expo` · keyframes `fade/scale/slide` |
| Z (R15) | `sticky:10 < header:20 < overlay:40 < modal:50 < popover:60 < toast:70 < tooltip:80` |
| Layout | `sidebar-width: 16rem` · `sidebar-width-icon: 3.5rem` |
| Tipografía | `font-sans` (Inter) · `font-mono` (JetBrains Mono) |

### 4.3 Reglas de theming

- **R3:** theming = remapear los MISMOS nombres en `.dark`. El componente nunca sabe el tema.
- **R4:** estados sutiles vía opacidad: `bg-primary/10`, `text-destructive/80`.
- **R5:** contraste mínimo: `fg/bg ≥ 15:1` · `muted ≥ 4.5:1` · `primary ≥ 4.5:1`. Verificable.
- **R6:** tema de marca = rotar HUE manteniendo L y C. No inventar valores.
- **Dark:** `--card` se eleva (`950→900`) y `--popover` sube un nivel más (`--popover: neutral-850`), de modo que Nivel 2 siempre queda por encima de Nivel 1; bordes con alpha (`white/10%`), scrim adaptativo (`--scrim` 70% en dark). En light el canvas es `neutral-100` y `--muted` es `neutral-200`: el card blanco se separa del fondo sin bordes duros.
- **`accent` ≠ `muted`:** `accent` = tinte azulado para hover/selección (`blue-50` light); `muted` = neutro para superficies atenuadas. Tokenizar el soft de estado: `--success-soft-foreground`/`--warning-soft-foreground` para badges `*Soft` sobre tint `/10`.

### 4.4 Escala tipográfica (semántica asignada)

`xs` captions/badges · `sm` **UI densa (default)** · `base` cuerpo · `lg` lead · `xl` título card · `2xl` sección · `3xl` página · `4xl` hero. Pesos 400/500/600/700. `2xl+` lleva `tracking-tight`.

---

## 5. Surfaces — sistema de profundidad

| Nivel | Nombre | Superficie | Borde | Sombra | Extra | z | Componentes |
|---|---|---|---|---|---|---|---|
| 0 | Canvas | `background` | — | — | — | — | `body` |
| 1 | Contenido | `card` | `border` | `shadow-sm` | `rounded-xl` | base | Card, Table, Alert |
| 2 | Flotante | `popover` | `border` | `shadow-md` | anima `scale` | popover(60) | Popover, Dropdown, Select, Tooltip*, Command |
| 3 | Overlay | `card` + scrim | `border` | `shadow-lg` | scrim `bg-scrim` (60% light · 70% dark) + `blur-sm` | overlay(40)/modal(50) | Dialog, Drawer, Sidebar móvil |

\* Tooltip = excepción: superficie invertida `bg-foreground text-background`.

**Reglas:** elevación por nivel (R13) · dark profundiza por luminosidad+alpha (R14) · jerarquía z inviolable (R15) · nivel ≥2 anima por `data-state` (R16) · scrim desde tokens (R17) · sombras son tokens (R18) · radios anidados: contenedor un paso sobre contenido · chrome de preview (R36).

### 5.1 Chrome de preview (R36)

Una superficie de preview muestra un artefacto (bloque full-screen, contrato, kitchen sink, sandbox, landing) rodeado de chrome de docs. La propiedad es única, para que cada superficie nueva no reinvente la regla:

1. **El chrome de docs vive en el borde superior** del preview, fuera del área interactiva del artefacto. Nunca cubre mobiliario inferior del bloque: CRUD pinta acciones masivas en `fixed bottom-6` y Settings una barra de guardado `sticky bottom-0`. Un chrome flotante al pie compite con ambos y tapa justo los controles que importan.
2. **El artefacto conserva su propio chrome** dentro del preview (sidebar, breadcrumb, buscador). Docs no lo duplica ni lo reemplaza.
3. **Alturas explícitas, nunca indefinidas.** Preview full-screen: marco `h-svh` + iframe `h-full`. Preview de contrato: cabecera de card + iframe `h-128`. Nada de `min-h-svh` en el marco — el `flex-1` no resuelve y el `h-full` del iframe colapsa.
4. **Profundidad desde tokens y sin comparar capas entre documentos.** Cada documento respeta su propia pila (`--z-sticky` barras, `--z-header` headers, `--z-popover` flotantes); el z del host y el del iframe no compiten porque no comparten contenedor de apilamiento.

Verificado por `scripts/check-docs-routes.mjs`: marco definido, iframe `h-full` y posición de la barra de demo en los 8 bloques.

---

## 6. Estados sistémicos

### 6.1 Máquina de estados canónica

```
pending ──▶ error ──(retry)──▶ pending
   │
   ├──▶ empty (0 items, consulta OK)
   └──▶ success (filled)
not-found / forbidden → nivel de RUTA, nunca en componente
```

**R19 · Orden de resolución inviolable:** `pending > error > empty > success`.

### 6.2 Matriz maestra

| Componente | pending | error | empty | permiso parcial |
|---|---|---|---|---|
| Table | skeleton rows (geometría real) | ErrorState colspan + retry | Empty colspan + CTA contextual | — |
| Card de datos | Skeleton geometría card | ErrorState `border-0` | Empty compacto | — |
| Form | campos disabled + submit loading | `aria-invalid` + focus al 1er error | — | `readOnly` para viewers |
| Button | `loading` (Spinner + `aria-busy`) | — | — | disabled + tooltip razón |
| Command | skeleton items | — | "Sin resultados para «q»" | items disabled con razón |
| Ruta | `loading.tsx` | `error.tsx` + reset | Empty full-height | página 403 |

### 6.3 Componentes del sistema de estados

- **`Empty`** — `Media + Title + Description + Content(CTA)`. Base de todo estado no-content.
- **`ErrorState`** — Empty compuesto + `role="alert"` + **retry obligatorio** (R22).
- **`DataState<T>`** — orquestador: `status/data/isEmpty/onRetry/loading/error/empty/children`.
- **`Spinner`** — átomo; `role="status"` solo cuando es el único indicador.

### 6.4 Reglas

- **R20:** Empty (CTA crear) ≠ NotFound (CTA navegar). Tercer caso: empty-por-filtros (CTA limpiar).
- **R21:** revalidación con datos → nunca skeleton; contenido + indicador sutil.
- **R23:** todo disabled explica por qué (tooltip; wrapper `<span>` porque disabled no emite eventos).
- **R24:** skeletons replican geometría real — cero layout shift.
- **R25:** a11y: contenedor en carga `aria-busy` · error `role="alert"` · skeletons `aria-hidden` · anuncios `aria-live="polite"`.

---

## 7. Arquetipos (registry:block)

| Block | Estructura | Reglas clave |
|---|---|---|
| **shell** | `SidebarProvider > flex h-svh overflow-hidden > Sidebar + Inset > Header(sticky) + main(overflow-auto)` | R27 scroll · colapso icon-rail · cookie `sidebar_state` · ⌘B · nav activo `sidebar-accent` · group labels uppercase tracking-wide |
| **master-detail** | grid `[20rem_1fr]` · selección en `?id=` · "sin selección" = Empty | R26 URL · móvil: detalle→ruta/Drawer |
| **crud** | PageHeader + toolbar(URL) + Table(estados) + paginación + bulk-bar flotante N2 | Empty dual · destructivo→AlertDialog |
| **settings** | nav anclas sticky + secciones Card · `max-w-4xl` | SaveBar sticky solo `isDirty` · zona peligro `border-destructive/40` |
| **auth/onboarding** | canvas `bg-muted/40` + Card centrada `max-w-sm` | onboarding = máquina de pasos + progreso |
| **empty-first** | `DataState` a nivel página → Empty `max-w-md` + CTA primaria+secundaria | primer run de cualquier sección |

**Reglas:** R26 estado de vista en URL · R27 regiones de scroll explícitas · R28 todo arquetipo hereda la máquina de estados · R29 sticky/fijos usan z-tiers + `bg-*/80 backdrop-blur border` · R30 adaptación móvil contractual (sidebar→offcanvas · detail→ruta · toolbar→overflow · tabla→cards).

---

## 8. Distribución

**Modelo A: registry + copy** (compatible esquema shadcn v1). El consumidor recibe el fuente; el registry es la compilación instalable de esta spec.

### 8.1 Instalación básica

```bash
npx shadcn@latest init
npx shadcn@latest add https://ui.acme.dev/r/theme-base.json
npx shadcn@latest add https://ui.acme.dev/r/form-field.json   # arrastra utils→input→form-field
```

### 8.2 A la medida

```jsonc
// components.json del consumidor
{ "registries": { "@acme": {
  "url": "https://ui.acme.dev/r/{name}.json",
  "headers": { "Authorization": "Bearer ${ACME_REGISTRY_TOKEN}" } } } }
```

```bash
npx shadcn@latest add @acme/brand-indigo    # tema = fusión CSS, cero código tocado
npx shadcn@latest add @acme/shell @acme/crud # blocks = arquetipos completos con estados
```

### 8.3 Actualización (regla de oro)

> **La personalización vive FUERA de los archivos del componente** (R34): tokens en `globals.css`, overrides vía `className` en el sitio de uso, estados vía atributos. Un consumidor conforme tiene componentes byte-idénticos al upstream → `add --overwrite` es upgrade limpio. `npx shadcn diff <item>` audita la deriva.

### 8.4 Reglas de distribución

- **R31:** todo item válido contra el esquema oficial; sin CLI propio obligatorio.
- **R32:** `dependencies` (npm) y `registryDependencies` (grafo) completas y topológicas.
- **R33:** los temas se instalan sin modificar componentes (fusión CSS).
- **R35:** la spec se versiona (`contractsVersion`). Renombrar `data-slot` o eliminar variantes = breaking → major + codemod.

---

## 9. Índice maestro de reglas

**Tokens (R1–R6):** R1 solo semánticos · R2 par -foreground · R3 remapeo en .dark · R4 sutilezas por opacidad · R5 contraste mínimo · R6 temas por rotación de hue.

**Componentes (R7–R12):** R7 cn() al final, consumidor gana · R8 forwardRef+spread · R9 estados por atributos · R10 iconos controlados por el componente · R11 data-slot estable · R12 exportar variantes CVA es contrato.

**Surfaces (R13–R18):** R13 elevación por nivel · R14 dark = luminosidad+alpha · R15 jerarquía z · R16 animación por data-state · R17 scrim desde tokens · R18 sombras son tokens.

**Estados (R19–R25):** R19 orden pending>error>empty>success · R20 empty≠not-found · R21 revalidación sin skeleton · R22 retry obligatorio · R23 disabled explica · R24 skeleton=geometría real · R25 a11y de estados.

**Arquetipos (R26–R30):** R26 estado en URL · R27 scroll explícito · R28 estados heredados · R29 sticky con z-tiers+blur · R30 adaptación móvil contractual.

**Distribución (R31–R35):** R31 esquema válido · R32 grafo completo · R33 temas sin tocar código · R34 personalización fuera del componente · R35 semver en contratos.

**Chrome de preview (R36):** R36 chrome de docs en el borde superior y nunca sobre el mobiliario del bloque · el artefacto conserva su chrome · alturas definidas, sin `min-h-svh` · z por tokens sin cruzar el iframe.

---

## 10. Contratos

### Formato estándar (`contracts/<nombre>.md`)

```markdown
# Contrato: <nombre>
- Tipo: registry:ui|component|block · Archivo · Deps · RegistryDeps
- Superficie: nivel 0–3 (si aplica)
- API: props + variantes (tabla CVA) + defaultVariants
- Anatomía: subcomponentes + data-slots
- Estados: matriz aplicable + interacción (focus/hover/disabled/data-state)
- A11y: roles, atributos, teclado
- Reglas específicas del componente
- Checklist de verificación
```

### Índice

| Capa | Contratos |
|---|---|
| lib | `utils` |
| Átomos | `button` `input` `badge` `skeleton` `spinner` `label` `separator` `avatar` `tooltip` |
| Moléculas | `form-field` `breadcrumb` |
| Surfaces | `card` `popover` `dialog` `tabs` |
| Estados | `empty` `error-state` `data-state` `sonner` |
| Datos | `table` |
| Shell | `page` `sidebar` |
| Blocks | `shell` `master-detail` `crud` `settings` `auth` `empty-first` `dashboard` `three-column` |
| Temas | `theme-base` `brand-*` `density-*` `radius-*` |

---

## 11. Verificación global

- [ ] Toggle `.dark` cambia todo sin tocar componentes (R3)
- [ ] `bg-primary/10` funciona vía `@theme inline` (R4)
- [ ] Contraste `muted-foreground` ≥ 4.5:1 en ambos temas (R5)
- [ ] Popover dentro de Dialog flota correctamente sin z manual (R15)
- [ ] `prefers-reduced-motion` desactiva animaciones
- [ ] `className` del consumidor gana en cualquier componente (R7)
- [ ] ErrorState siempre ofrece retry y se anuncia (R22, R25)
- [ ] Refetch con datos: cero skeletons, cero parpadeo (R21)
- [ ] Shell sin scroll en body; solo regiones designadas (R27)
- [ ] `shadcn diff` muestra deriva cero en consumidor conforme (R34)

---

## Anexo A · Estructura del repo

```
design-system/
├── SPEC.md                    ← este documento
├── tokens/globals.css         ← fuente de verdad visual
├── contracts/*.md             ← un contrato por componente
├── registry.json              ← grafo instalable
├── components/ui/*.tsx        ← implementación de referencia
├── blocks/*/*.tsx             ← arquetipos
└── themes/*.css               ← variantes instalables
```

## Anexo B · Prompt de arranque para agentes

```markdown
Estás implementando sobre ACME-UI. Lee SPEC.md y respeta R1–R35 sin
excepciones. Los tokens viven en tokens/globals.css; los componentes SOLO
consumen tokens semánticos (R1). Sigue contracts/<nombre>.md y el patrón
de 6 piezas (CVA, forwardRef, spread, cn() final, data-slot, asChild).
Toda vista de datos usa DataState con orden pending>error>empty>success (R19).
Verifica tu salida contra el checklist del contrato antes de terminar.

Tarea: <generar componente X / componer arquetipo Y / crear tema Z>.
```

---

## Cierre del proyecto

Con este documento el ciclo queda completo:

```
Diseñar → Especificar → Construir → Distribuir → Actualizar
 (P1-2)     (SPEC)      (P2-5)      (registry)    (R34-35)
```

**Cómo usarlo desde mañana:**

1. **Test de fuego:** dale `SPEC.md` + `contracts/combobox.md` (que no existe aún) a un agente y pide el componente. Si el resultado pasa el checklist sin intervención tuya, la spec se sostiene sola — ese era el objetivo.
2. **Primer registry real:** publica `theme-base` + `button` + `form-field` como items estáticos e instálalos en un proyecto vacío.
3. **Versiona desde el día uno:** cualquier cambio de `data-slot` o variante, `contractsVersion` sube.

Los siguientes candidatos naturales de extensión: `Sheet` (N3 lateral), `Command` (⌘K completo), `Select`, `DataTable` con sorting, y el codemod de migración cuando llegue la v2.
