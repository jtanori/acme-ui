Closes #

## Issue acceptance criteria

<!-- Copia los checkboxes del issue enlazado. -->

- [ ]

## In scope

<!-- Lista los archivos/áreas que este PR espera cambiar y por qué. Un issue por PR. -->

-

## Out of scope / deferred

<!-- Lista exclusiones conocidas o hallazgos de revisión movidos a follow-up. Enlaza cada issue. -->

-

## Verification

<!-- Comandos ejecutados y resultados. El gate es pnpm verify (scripts/verify.sh). -->

- [ ] `pnpm verify` (o indica qué no pudo correr y por qué — ver AGENTS.md)

## Adversarial review

<!-- Ataca tu propio diff antes de abrir el PR (ver AGENTS.md). Registra cada
     hallazgo como fixed / deferred to follow-up issue / rejected with rationale. -->

- [ ] Scope: cada archivo cambiado está declarado arriba; un issue por PR
- [ ] Design system / contracts: R1–R36 respetadas; contrato + `registry.json` actualizados si aplica; `contractsVersion` si es breaking
- [ ] a11y / UX: foco visible, teclado, ARIA, contraste light/dark (R5)
- [ ] Tests / gates: un test o gate reproduce el bug / verifica el fix (o por qué no aplica)
- [ ] Docs: comandos, contratos o páginas de docs actualizados si cambiaron

## Review & merge gate

<!-- Solicita review a CodeRabbit comentando @coderabbitai review cuando esté
     configurado. Espera CI + review, triagea cada hallazgo y solo entonces mergea.
     Si CodeRabbit está limitado/no disponible, regístralo aquí. -->

- [ ] CodeRabbit review requested (`@coderabbitai review`) and completed (or unavailable/skipped recorded)
- [ ] All review findings triaged (fixed / deferred to follow-up / rejected with rationale)
- [ ] CI `verify` + `PR scope contract` green; no pending reviews before merge

## contractsVersion

- [ ] No aplica (sin cambio de contrato)
- [ ] Patch / Minor / Major (R35) — changeset añadido si es breaking

## Screenshots (si cambia UI)

<!-- Light y dark. -->

## Regla de alcance

Si un hallazgo o fix cae fuera del alcance declarado, actualiza el issue/scope
antes de trabajarlo o muévelo a un follow-up issue. No expandas este PR a
hardening no relacionado ni a maquinaria pre-existente. Criterios completos:
`docs/definition-of-done.md`.
