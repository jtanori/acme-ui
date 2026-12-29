# Definition of Done — ACME-UI

> Un cambio está **terminado** solo cuando cumple **todos** los criterios de
> esta lista. Si falta uno, el PR no se fusiona.
>
> **Qué verifica el CI automáticamente:** `pnpm verify` (`scripts/verify.sh`)
> corre docs sync consumer-zero, workflow checks, import boundaries, typecheck,
> blocks typecheck, build + validación del registry, consumer fixture Vite/React,
> contrast check (R5) + theme contract, docs drift, counts derivados,
> style audit, token leakage audit strict, build de docs (páginas del catálogo
> + registry público), route smoke, block behavior, a11y (axe), bundle budget,
> secret scan, dependency audit y `scripts/audit-system.mjs`.
> El resto de esta lista es checklist del PR
> (ver `.github/PULL_REQUEST_TEMPLATE.md`, enforced por
> `.github/workflows/pr-scope.yml` cuando esté activo).

## 1. Alcance y trazabilidad

- [ ] El PR enlaza **un** issue (`Closes #N`). Un issue por PR; sin refactors
      ni cambios fuera de alcance.
- [ ] Cada archivo cambiado está declarado en *In scope* del PR.
- [ ] Cada hallazgo de revisión se triagea: defecto en alcance / regresión
      del PR (se corrige aquí) o fuera de alcance (follow-up issue). Tras 2
      rondas de revisión, pausa para revisión de alcance.

## 2. Tokens y contratos (R1–R35)

- [ ] Los componentes solo consumen tokens semánticos (R1); sin hex ni
      primitivos (`--neutral-*`) en `components/ui` ni en `blocks`.
- [ ] Si cambia un token: actualizado `packages/tokens/globals.css` + contrato;
      `pnpm check:contrast` pasa en light y dark (R5).
- [ ] Si cambia API, variantes o `data-slot`: actualizado
      `packages/registry/contracts/<name>.md` y `registry.json` si cambian
      archivos/dependencias.
- [ ] Si es breaking (renombra `data-slot`, elimina variante): bump de
      `contractsVersion` en `SPEC.md` (R35) + changeset `major`.
- [ ] Si un componente/bloque añade copy de chrome (texto visible, `aria-label`,
      `placeholder` o fallback de estado) que el consumidor no pasa por
      props/children, vive en `defaultXMessages` + contrato y se sobrescribe con
      `messages` (ver `docs/i18n.md`); si toda la copy es consumer-supplied, no
      se añade catálogo.
- [ ] `registryDependencies` completas y sin ciclos: `pnpm check:registry` (R32).
- [ ] Nunca se editan archivos generados: `apps/docs/components/ui/`,
      `apps/docs/lib/utils.ts`, `apps/docs/app/tokens.generated.css`.

## 3. Código y gate

- [ ] `pnpm verify` sale 0 (`scripts/verify.sh`).
- [ ] `pnpm check:types` sin errores.
- [ ] `pnpm check:blocks-types` typechequea todos los archivos de
      `packages/registry/blocks` sin errores.
- [ ] `pnpm check:registry` sin errores (sin ciclos; el conteo canónico vive en `packages/registry/registry.json`).
- [ ] `pnpm check:contrast` sin errores.
- [ ] `pnpm check:tokens` (`node scripts/audit-token-leakage.mjs --strict`) sin
      clases arbitrarias `[...]` ni fracciones fuera del grid 4px en docs/landing.
- [ ] `pnpm --filter docs build` genera todas las páginas del catálogo sin errores.
- [ ] `node scripts/audit-system.mjs` en 100% (inventario dinámico desde
      `packages/registry/registry.json`; el reporte por defecto
      `scripts/audit-report.json` está ignorado por git, usar `--out <path>` o
      `AUDIT_REPORT_PATH` para otra ruta).
- [ ] `node scripts/audit-styles.mjs` y `node scripts/check-docs-drift.mjs` en verde.
- [ ] `node scripts/audit-a11y.mjs` en **0 violaciones** (axe-core, todas las
      rutas del catálogo, light + dark). Ambas corridas son parte de
      `pnpm verify`; requiere un Chromium (`pnpm exec playwright install
      --with-deps chromium`, o `CHROMIUM_PATH`).
- [ ] `node scripts/audit-bundle.mjs` dentro del presupuesto de
      `scripts/bundle-budget.json` (gzip por ruta, medido en el navegador).

## 4. Tests y gates

- [ ] Si el cambio agrega comportamiento o corrige un bug, hay un gate/script
      que lo verifica (o se explica por qué no aplica).
- [ ] Un gate nuevo se vio **fallar** con el problema presente antes de darlo
      por bueno (reintroduce el fallo, observa el rojo, restaura). Evidencia en
      el PR.

## 5. Documentación

- [ ] Si cambia un comando, script, contrato o flujo, se actualiza
      `README.md`, `CONTRIBUTING.md`, `SPEC.md` o la página de docs
      correspondiente.
- [ ] Si cambia comportamiento visible de un componente/bloque, la página
      `/docs/components/<name>` o `/docs/blocks/<name>` lo refleja
      (`contracts.json`/MDX regenerados con `sync:all`).
- [ ] Cambio de contrato indicado en el PR (breaking o "sin breaking changes").

## 6. Seguridad

- [ ] Sin secretos en código, logs ni commits (cuando exista #6: `pnpm secrets`).
- [ ] Sin cambios en infraestructura compartida (tokens/registry/CI) fuera del
      alcance del issue.
- [ ] Dependencias nuevas justificadas y `pnpm-lock.yaml` actualizado en el PR.

## 7. Verificación en entorno real

- [ ] El cambio se probó en local con `pnpm dev` (o se explica por qué no aplica).
- [ ] Si toca UI de docs: evidencia light + dark (captura o descripción de lo
      verificado). Las capturas se producen con el workflow `screenshots`, que
      corre sobre cualquier rama sin mergear y acepta grupos de rutas:

      ```bash
      gh workflow run screenshots.yml --ref <rama> \
        -f group=kitchen-sink -f theme=both      # o: docs · components · blocks · changed
      gh run download <run-id> -n screenshots
      ```

      Grupos: `all` · `landing` · `docs` · `components` · `blocks` ·
      `kitchen-sink` · `changed` (sólo las rutas que el diff puede afectar).
      En local: `node scripts/screenshots.mjs --group <grupo> [--theme light]`.
- [ ] Si toca a11y: teclado/foco/ARIA revisados.
- [ ] Si toca despliegue: se indica qué se probó y qué queda pendiente
      (Railway no se prueba en PRs normales).

## 8. Adversarial review (antes de abrir el PR)

- [ ] Pasada adversarial registrada en el PR: alcance, R1–R35/contratos,
      a11y, tests/gates, documentación.
- [ ] Cada hallazgo con disposición: fixed / deferred to follow-up issue /
      rejected with rationale.

## 9. Revisión y merge gate

- [ ] CodeRabbit review solicitado (`@coderabbitai review` si está
      configurado) y completado; o disponibilidad/limitación registrada en el
      PR (`CodeRabbit: unavailable/skipped — <razón>`).
- [ ] Todos los hallazgos del review (CodeRabbit u otros) con disposición
      registrada: fixed / deferred to follow-up issue / rejected with rationale.
- [ ] CI en verde en la rama del PR (`verify` y `PR scope contract`).
- [ ] Antes del merge: sin checks requeridos pendientes y sin reviews en curso.
- [ ] Branch protection de `main` respetada: PR enlazado a issue, checks
      requeridos verdes (`verify`, `PR scope contract`), sin force-push ni
      borrado de rama.
