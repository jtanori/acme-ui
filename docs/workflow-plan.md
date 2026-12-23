# Workflow plan — ACME-UI

> **Estado:** adoptado por issues #1–#10. Fuente de verdad operativa:
> [`AGENTS.md`](../AGENTS.md) (instrucciones para agentes),
> [`docs/definition-of-done.md`](./definition-of-done.md) (criterios de cierre)
> y [`scripts/verify.sh`](../scripts/verify.sh) (gate único).

## 1. Auditoría de `jtanori/asistente` (referencia)

`asistente` demostró que estas piezas reducen scope creep, drift y falsos
"verde":

| Pieza en asistente | Qué hace | Por qué importa |
|---|---|---|
| `AGENTS.md` | Instrucciones para agentes: comandos, gate, *honesty rule*, disciplina de alcance, adversarial review | El agente no inventa capacidades ni declara verde lo que no corrió |
| `scripts/verify.sh` + `pnpm verify` | Gate único local idéntico a CI | “Verde en local” = verde en CI; sin divergencia |
| `.github/workflows/pr-scope.yml` + `PULL_REQUEST_TEMPLATE.md` | Enforcea issue enlazado + secciones de contrato de alcance | El contrato de alcance deja de ser sugerencia |
| `scripts/pr-scope-selftest.mjs` | Corre el JS embebido del workflow contra fixtures | Las regex del workflow no tienen linter y fallan en silencio |
| `scripts/check-workflow.sh` | Valida YAML, sintaxis de scripts, DoD, CODEOWNERS, paridad de gate | El propio flujo de trabajo es código verificado |
| `docs/definition-of-done.md` | Checklist de cierre completo | Define “terminado” sin ambigüedad |
| Issue templates YAML | Formularios con campos obligatorios y evidencia | Evita issues sin repro/evidencia/criterios |
| `scripts/secret-scan.mjs` + `.gitleaks.toml` + `audit-gate.mjs` | Escaneo de secretos y advisories triados | Supply chain básico sin ruido |
| `.coderabbit.yaml` | Review advisory con instrucciones por ruta (scope + seguridad) y filtros de generados | Revisión automática sin ratchet |
| Disciplina adversarial | 3 buckets de triage, pausa tras 2 rondas, “prove a gate can fail” | Evita PRs que se expanden y gates que nunca falla |
| Branch protection + labels + milestones | PR obligatorio, checks requeridos, taxonomía y roadmap | El flujo queda enforced en GitHub |

## 2. Mapeo a ACME-UI

| asistente | ACME-UI (issue) |
|---|---|
| `AGENTS.md` | `AGENTS.md` adaptado a R1–R35, consumer-zero, contratos y `contractsVersion` (#2) |
| `docs/definition-of-done.md` | `docs/definition-of-done.md` con checklist de tokens, contratos, registry, docs y a11y (#2) |
| `scripts/verify.sh` | `scripts/verify.sh` + `pnpm verify` + job único `verify` en CI (#1 ✅) |
| `pr-scope.yml` + template + selftest | Mismo contrato de alcance; job con `name: PR scope contract` (#3) |
| Issue templates YAML | Bug, Component, Token, A11y y Drift como formularios (#4) |
| `check-workflow.sh` | `scripts/check-workflow.sh` + `scripts/audit-styles.mjs` + paridad de tokens y drift consumer-zero/contratos (#5) |
| `secret-scan.mjs`, `audit-gate.mjs` | `pnpm secrets`, `pnpm audit:gate`, gitleaks en CI (#6) |
| `.coderabbit.yaml` | Instrucciones para `packages/registry/**`, `packages/tokens/**`, `contracts/**`, `apps/docs/**`, `.github/**` (#7) |
| Branch protection | Ruleset único `main`, 0 aprobaciones, sin bypass, strict checks `verify` + `PR scope contract`; labels; milestones (#8) |
| — | Remediación visual/tokens de docs guiada por los gates de #5 (#9) y route smoke + screenshots (#10) |

## 3. Divergencias corregidas

- **pnpm version conflict:** `ci.yml`/`deploy.yml` fijaban `version: 9` con
  `packageManager: pnpm@9.15.0` → `pnpm/action-setup` fallaba. Ahora el
  action lee `packageManager` (#1).
- **Lint falso:** `check:lint` ejecutaba `eslint .` sin ESLint instalado ni
  configuración. Se retiró de scripts y CI; si se quiere lint real será un
  follow-up con config y dependencias (#1).
- **Docs compile desde red:** `docs-compile-from-registry` usaba
  `npx shadcn@latest add`; el gate usa `docs:sync` local + build de docs (#1).
- **Deploy ruidoso:** `deploy.yml` fallaba en cada push sin secrets; ahora los
  jobs se condicionan a `vars.DEPLOY_ENABLED == 'true'` o `workflow_dispatch` (#1).
- **Drift de tokens:** `docs/app/globals.css` perdió las primitivas
  `--neutral-*` al dejar de importar `tokens.generated.css`; el gate de estilos
  (#5) lo detecta y #9 lo corrige y cablea como bloqueante.

## 4. Branch protection de `main`

> **Estado: aplicado (2026-12-23, issue #8).**
> `gh api repos/jtanori/acme-ui/rulesets` → un ruleset activo `main` con las
> reglas de abajo; sin classic protection duplicada. Repo settings:
> `delete_branch_on_merge: true`, `allow_update_branch: true`.

Una sola fuente de verdad: **ruleset** (no duplicar con classic protection
como en `asistente`, donde ruleset y classic protection tenían criterios
contradictorios).

```json
{
  "name": "main",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    {
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": true,
        "allowed_merge_methods": ["merge", "squash", "rebase"]
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": true,
        "required_status_checks": [
          { "context": "verify", "integration_id": 15368 },
          { "context": "PR scope contract", "integration_id": 15368 }
        ]
      }
    }
  ]
}
```

Racional:

- **Único mantenedor:** `required_approving_review_count: 0` y
  `require_code_owner_review: false` (con 1 aprobación el mantenedor no podría
  aprobar su propio PR; en `asistente` el ruleset aún tenía
  `require_code_owner_review: true`, inconsistente con su propia DoD).
- **Contextos reales:** `verify` es el job único de CI (#1) y
  `PR scope contract` es el `name:` del job de `pr-scope.yml` (#3).
- **Sin `bypass_actors`:** las reglas aplican también a administradores; con
  0 aprobaciones el mantenedor fusiona con checks verdes.
- **Repo settings:** `delete_branch_on_merge: true`, `allow_update_branch: true`
  (como `asistente`).
- **CODEOWNERS:** `@jtanori` (el equipo `@jtanori/design-system-core` no existe
  y nunca disparó revisiones).

Aplicar con:
`gh api repos/jtanori/acme-ui/rulesets -X POST --input .github/rulesets/main-protection.json`

## 5. Plan de issues

| # | Issue | Depende de | Estado |
|---|---|---|---|
| 1 | CI pnpm conflict + gate único `pnpm verify` | — | ✅ |
| 2 | AGENTS.md + DoD + workflow-plan | #1 | ✅ |
| 3 | PR scope contract (template + pr-scope.yml + selftest) | #2 | ✅ |
| 4 | Issue templates YAML + config | #2 | ✅ |
| 5 | `check-workflow.sh` + `audit-styles.mjs` + drift gates | #1, #2, #3 | ✅ |
| 6 | Secret scan + dependency audit gate | #1 | ✅ (follow-up #16) |
| 7 | `.coderabbit.yaml` | #2 | ✅ |
| 8 | Branch protection, labels, milestones | #1, #3, #4 | ✅ |
| 9 | Remediación visual/tokens (gates en rojo → verde) | #5 | pendiente |
| 10 | Route smoke + screenshots light/dark | #1, #9 | pendiente |
| 16 | Remediate baseline dependency advisories | #6 | follow-up |
| 20 | PR review flow: request CodeRabbit review, wait CI + review, triage | #3, #7 | ✅ |

## 5.1 Flujo de PR y review (CodeRabbit)

Flujo obligatorio por issue/PR:

**adversarial review del diff → abrir PR → solicitar review a CodeRabbit (`@coderabbitai review`) si está configurado → esperar CI + resultado del review → triage de hallazgos → recién entonces merge.**

- **Auto-review omitido en este repo:** CodeRabbit omite reviews automáticos en
  repos con <10 estrellas (*"This repository does not receive automatic reviews
  because it has fewer than 10 stars"*); hay que solicitarlo explícitamente con
  un comentario `@coderabbitai review` (o su checkbox "Trigger review").
  Si está rate-limited/no disponible, se registra
  `CodeRabbit: unavailable/skipped — <razón>` en el PR y se continúa.
- **Merge gate:** no se mergea con defectos en alcance abiertos, checks
  requeridos pendientes (`verify`, `PR scope contract`) o un review en curso.
- **Enforcement:** `.github/PULL_REQUEST_TEMPLATE.md` incluye la sección
  `## Review & merge gate`; `pr-scope.yml` la exige y `check-workflow.sh`
  valida los marcadores en template/AGENTS/DoD.

## 6. Adversarial review del flujo

- **Gate único:** si CI vuelve a correr pasos sueltos además de `pnpm verify`,
  `check-workflow.sh` (#5) fallará; la paridad se valida automáticamente.
- **Gate en rojo intencional:** `audit-styles` (#5) se ve fallar contra `main`
  antes de #9; no se cablea como bloqueante hasta que #9 lo pone verde, para
  evitar deadlock de merges.
- **Branch protection tardía:** aplicar el ruleset antes de que existan `verify`
  y `PR scope contract` bloquearía todos los PRs; por eso #8 va después de #1/#3.
- **Honestidad:** el DoD distingue lo que verifica CI de lo que es checklist
  manual del PR.
