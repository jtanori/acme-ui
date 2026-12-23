# Dependency audit — allow-list

> **Fuente de verdad de aceptación de advisories** para `pnpm audit:gate`
> (`scripts/audit-gate.mjs`). El script lee todos los IDs `GHSA-…` presentes
> en este documento y falla ante cualquier advisory **nuevo** que no esté aquí.
> Un advisory aceptado no es silencio: tiene justificación y fecha de revisión.

## Proceso de triage

1. `pnpm audit:gate` falla listando los advisories no aceptados.
2. Para cada uno: evaluar si afecta al runtime desplegado (docs site estático),
   si es build-time, y si hay upgrade disponible.
3. Añadir fila aquí con ID, módulo, severidad, justificación y fecha de revisión.
4. Si hay fix razonable, actualizar dependencias y reducir esta lista.

## Estado actual (2026-12-23, issue #16)

`pnpm audit --prod`: **0 advisories** (0 critical, 0 high, 0 moderate, 0 low).

La línea base anterior (52 advisories de `next@16.0.0`, `sharp` y `postcss`
transitivos) se remedió actualizando `next` y `@next/mdx` a **16.5.3** en
`apps/docs` (PR de #16). No hay advisories aceptados actualmente.

| Advisory | Módulo | Severidad | Justificación | Revisado |
|---|---|---|---|---|
| — | — | — | Sin advisories aceptados | 2026-12-23 |
