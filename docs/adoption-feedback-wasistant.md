# Feedback de adopción — Wasistant / ACME-UI

Estado de la revisión del handoff de Wasistant contra ACME-UI `main` (`6839df5`, 61 items de registry). El reporte fuente es el spike aislado de Wasistant:

- PR: https://github.com/jtanori/asistente/pull/177
- Documento: `docs/design/acme-ui-spike-report.md`
- Upstream pineado validado: `jtanori/acme-ui` `14931b0` (`14931b0e7b01ede5bda8df0f43a87ef509927320`, 61 items)
- Resultado del spike: **GO para milestone #8** con follow-ups no bloqueantes.

> El GO valida un fixture Vite/React aislado con el slice de ACME-UI instalado desde el registry desplegado; no valida rutas productivas de Wasistant ni sustituye su migración. Este documento registra la disposición upstream de cada hallazgo para ACME-UI.

## Frontera de responsabilidad

- **ACME-UI aporta:** primitivas y bloques copy-in, tokens semánticos y contrato de tema, registry/contratos/endpoints machine-readable, patrones de a11y/estados y slots/callbacks consumer-owned.
- **Wasistant (consumidor) posee:** rutas y chrome propios (`WarmShell`), wrappers de auth/legal, sesión, datos, lógica de dominio (restaurantes/WhatsApp/onboarding/integraciones), textos legales y su tema de marca `@ab/ui/theme.css`.
- **Fuera de ACME-UI:** lógica de negocio, integraciones de terceros, OAuth/iconos de marca, envío de correos, autenticación real y decisiones de producto de Wasistant.

## Re-verificación de hallazgos contra `main` (`6839df5`)

| # | Hallazgo del spike | Estado verificado en `main` | Evidencia / disposición |
| --- | --- | --- | --- |
| 1 | Namespacing de dependencias del registry | **Resuelto** | `0bb0a17` (#164): todas las `registryDependencies` son `@acme/*` (0 no namespaced en 61 items); instalación transitiva verificada por Wasistant y por el consumer fixture. |
| 2 | Acoplamiento de `shell` a router/Next | **Resuelto en primitivas/demos; wrapper consumer-owned** | `9bd59bd` (#147): `ShellLayout`, `AppSidebar` y `SiteHeader` no importan `next/*` y aceptan `linkComponent`/estado controlado; `f2cacdf` (#148) añade `open`/`mobileOpen`. Wasistant mantiene su `WarmShell` por copy/chrome propios. |
| 3 | Chrome de `shell`/`SiteHeader` y wrapper requerido | **Wrapper esperado, no bloqueante** | `SiteHeader` es 56 px y sólo renderiza búsqueda/⌘K con `onSearchClick` (`c29d289` #111); `AppSidebar` sólo muestra menú si hay items accionables (si no, identidad estática). El consumidor puede usar primitivas `Sidebar*` y su propio header de 64 px. |
| 4 | Normalización de `theme-base` por el CLI | **Esperado, no bloqueante** | `shadcn` normaliza comentarios/espacios en `src/app/globals.css`; el contrato de tokens (`packages/tokens/theme-contract.json`) no cambió entre `8448a17` y `14931b0`. Wasistant usa `@ab/ui/theme.css` como tema canónico. |
| 5 | `header`/`navbar`/`footer` no crean archivos target al instalar | **Corregido en #189** | Targets `app/(app)/_components/header.tsx` y `app/(marketing)/_components/{navbar,footer}.tsx` declarados como `registry:component` (eran `registry:page`); `verify-consumer.ts` instala y verifica los 3 archivos target. |
| 6 | Variantes soft de `Badge` con `rounded-full` | **Decidido y documentado en #191** | Se mantiene `rounded-full` como soft pill intencional; el contrato `badge.md` aclara base `rounded-md` vs soft pill y documenta el override `className="rounded-md"` (R34). El sandbox de docs expone variantes soft + control de radio y el behavior check verifica pill default + override `rounded-md`. |
| 7 | `PublicPageLayout` con labels/prefijos en español | **Corregido en #190** | `PublicPageLayout` acepta `navLabel` y `metaUpdatedPrefix`/`metaEffectivePrefix`/`metaVersionPrefix` con defaults ES (heredadas por `PublicDocumentPage`, `PublicContactPage` y `PublicUnsubscribePage`); la demo muestra override EN y el behavior check cubre ambos. Convención general de copy/i18n en #196. |
| 8 | Diferencias de `AuthBlock` (remember-me/email) | **Wrapper/ composición esperada** | Login de `AuthBlock` muestra remember-me y change-password no incluye email; Wasistant compone sus wrappers de auth con las primitivas instaladas. El contrato de auth (#160, `61cfcde`) documenta modos/slots/copy; no requiere cambio upstream. |

## Evidencia re-verificada en ACME-UI

- `git diff --quiet 8448a17 14931b0 -- packages/tokens/theme-contract.json` → sin cambios de contrato de tema.
- `packages/registry/registry.json`: 61 items, todas las `registryDependencies` namespaced `@acme/*`.
- `packages/registry/{components/ui,blocks}`: sin imports `next/*`.
- `packages/registry/blocks/public-pages/page.tsx`: labels/prefijos ES confirmados (ver #190).
- `packages/registry/components/ui/badge.tsx` + `contracts/badge.md`: `rounded-full` soft pill intencional; override `className="rounded-md"` documentado y verificado en #191.
- Reporte #134/#157: cambios posteriores a `14931b0` son docs/contracts/code-splitting de docs; no cambian componentes runtime del slice instalado.

## Issues hijos y decisiones

- **#189** — `header`/`navbar`/`footer`: shadcn no crea archivos target al instalar (fricción de instalación; investigar/fix/workaround + fixture).
- **#190** — `public-pages`: labels de navegación y prefijos de meta configurables (i18n EN).
- **#191** — `Badge` soft: decidir `rounded-full` vs `rounded-md` y documentar override.
- **#192** — investigación de performance (no relacionada con bloqueo del handoff; seguimiento independiente).
- **#196** — convención de copy/mensajes por componente y guía de i18n (`docs/i18n.md`); migración troceada en #199–#203.

## Breaking changes / migración

No surge ningún cambio breaking de API pública para ACME-UI de esta revisión; no hay que incrementar `contractsVersion` por el handoff. Las decisiones #190/#191 son aditivas o de documentación/override; cualquier cambio futuro que altere API pública deberá seguir R35 (major + changeset + notas de migración).

## Límite documental

El reporte de spike disponible en PR #177 resume hallazgos y validaciones; no transcribe las preguntas P0/P1 textuales del documento original de Wasistant. Si se necesitan para decisiones de producto, deben solicitarse al equipo de Wasistant; no bloquean el GO de milestone #8 ni los follow-ups upstream registrados.
