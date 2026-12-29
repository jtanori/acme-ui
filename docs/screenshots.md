# Screenshots del sitio de docs — cómo se toman y para qué

> Herramienta interna (`scripts/screenshots.mjs` + `.github/workflows/screenshots.yml`).
> No es parte del registry ni del sitio público: es la evidencia visual que
> acompaña a un PR cuando algo cambia en la UI de docs.
>
> Dos salidas distintas:
> - **Capturas de página completa** (`light` / `dark`): cómo se ve cada ruta.
> - **Barrido de foco** (WCAG 2.4.7): si cada elemento enfocable muestra
>   indicador y si algún anillo queda recortado por un ancestro con scroll.
>   El veredicto vive en `focus-<theme>.json`.

---

## 1. En CI (la vía normal)

El workflow `screenshots` es **`workflow_dispatch`**: corre sobre cualquier rama,
**sin mergear a `main`**.

```bash
# todas las rutas, light + dark, con barrido de foco (por defecto)
gh workflow run screenshots.yml --ref <rama>

# sólo las 4 páginas del kitchen sink, sólo light, sin barrido de foco
gh workflow run screenshots.yml --ref <rama> \
  -f group=kitchen-sink -f theme=light -f focus=false

# sólo las rutas que el diff puede afectar
gh workflow run screenshots.yml --ref <rama> \
  -f group=changed -f base_ref=origin/main

gh run download <run-id> -n screenshots
gh run watch <run-id>
```

### Entradas

| entrada | valores | por defecto | para qué |
|---|---|---|---|
| `group` | `all` · `landing` · `docs` · `components` · `blocks` · `kitchen-sink` · `changed` | `all` | qué rutas se capturan |
| `theme` | `both` · `light` · `dark` | `both` | qué tema(s) se capturan |
| `focus` | `true` · `false` | `true` | añadir el barrido de foco (WCAG 2.4.7) |
| `base_ref` | cualquier ref de git | `origin/main` | base contra la que se calcula el grupo `changed` |

### Qué sale

El artefacto `screenshots` (retención 7 días) contiene:

```
manifest.json                     ← qué se capturó, con qué navegador y desde qué grupo
<slug>-<theme>.png                 ← una captura por ruta y tema
focus/manifest.json               ← manifiesto del barrido de foco
focus/focus-<theme>.json          ← veredicto por elemento (foco visible, recorte)
focus/<slug>-<theme>-NN.png       ← captura de cada hallazgo
```

Tamaño aproximado: **~23 MB** para el barrido completo (93 rutas × light/dark) y
**~0,5 MB** para `group=kitchen-sink` con un solo tema. El barrido de foco sobre
todas las rutas es la parte lenta (~6 min); sobre un grupo, segundos.

## 2. Los grupos

| grupo | rutas | qué cubre |
|---|---|---|
| `all` | 93 | todo el catálogo (por defecto) |
| `landing` | 1 | la landing `/` |
| `docs` | 17 | las páginas de prosa (Getting Started, Agentes, Foundations & Tokens) |
| `components` | 47 | las páginas de componentes |
| `blocks` | 24 | las páginas de bloques y sus shells |
| `kitchen-sink` | 4 | Foundations, Forms & Actions, Overlays & Feedback, Data & Navigation |
| `changed` | variable | sólo las rutas que el diff puede afectar |

El catálogo de rutas se deriva del `catalog.json` generado, así que un
componente o bloque nuevo entra en el barrido sin tocar una lista a mano.

### El grupo `changed`

`changed` compara el diff contra `base_ref` y mapea cada archivo a las rutas que
puede afectar:

| archivo | rutas |
|---|---|
| `packages/registry/components/ui/<x>.tsx` | `/docs/components/<x>` |
| `packages/registry/contracts/<x>.md` | la página del componente o del bloque `<x>` |
| `packages/registry/blocks/<x>/…` | `/docs/blocks/<x>` y su shell |
| `apps/docs/content/docs/<ruta>.mdx` | esa misma página |
| `apps/docs/components/docs/kitchen-sink/…` | las 4 páginas del kitchen sink |
| `scripts/`, `docs/`, `.github/`, `.changeset/` | ninguna (no cambian una página) |
| tokens, temas, `SPEC.md`, el chrome de docs, el sandbox | **todas** |

La última fila es la regla de seguridad: un archivo que no se puede atribuir a
una ruta puede cambiar cualquiera, así que la selección se amplía a todo el
catálogo. Preferimos una captura de más a una que falte. Cada run imprime qué
archivos forzaron esa ampliación.

Si el diff no toca ninguna página, el grupo `changed` no falla: escribe un
manifiesto con la lista de archivos y termina con 0 rutas.

## 3. En local

```bash
pnpm --filter docs build            # hace falta el build de producción
node scripts/screenshots.mjs --groups                    # catálogo de grupos
node scripts/screenshots.mjs --group kitchen-sink --list # rutas del grupo
node scripts/screenshots.mjs --group kitchen-sink --theme light
node scripts/screenshots.mjs --focus --focus-shots       # barrido de foco
node scripts/screenshots.mjs --only button,switch        # subconjunto por slug
node scripts/screenshots.mjs --group changed --base origin/main
```

`--only` (filtro por slug) se combina con `--group`: ambos filtros se aplican.

### Sin CDN de Playwright

El script acepta un Chromium de npm (`@sparticuz/chromium` trae el binario y las
librerías NSS/NSPR dentro del tarball):

```bash
CHROMIUM_PATH=/tmp/chromium \
LD_LIBRARY_PATH=/tmp/al2023libs/lib:$LD_LIBRARY_PATH \
node scripts/screenshots.mjs --group kitchen-sink
```

## 4. Limitaciones conocidas

- El **artefacto del workflow no se puede descargar desde un sandbox sin acceso
  al CDN de artefactos** (`*.blob.core.windows.net`). La captura se puede hacer
  en local; el artefacto hay que descargarlo desde una red normal.
- El barrido de foco **no sustituye a una revisión manual**: mide si el estilo
  computado cambia al enfocar y si el anillo queda recortado, no si el indicador
  es *legible*. Ese juicio sigue siendo humano.
- El grupo `changed` razona sobre rutas, no sobre píxeles: una página puede
  verse afectada por un cambio en otro sitio (tokens, un componente compartido).
  Para una revisión de UI completa, usa `all` o el grupo temático.

## 5. Relación con el resto del gate

Las capturas **no** son un gate: `pnpm verify` no las ejecuta (son caras y
necesitan un navegador). Son evidencia que el PR adjunta cuando toca la UI de
docs — ver §7 de [definition-of-done.md](./definition-of-done.md). Los gates que
sí son automáticos (`audit-a11y`, `audit-bundle`, `audit-styles`) corren en
`pnpm verify` sobre todas las rutas.
