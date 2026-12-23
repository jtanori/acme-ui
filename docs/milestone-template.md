# Milestone template

>Copia esta estructura al crear un milestone en GitHub (o vía
>`gh api repos/jtanori/acme-ui/milestones -f title="..." -f description="..."`).
>Un milestone agrupa issues que comparten un objetivo de salida verificable.

## Nombre

`<versión o tema>` — p. ej. `v1.0.0 — Docs & Registry Polish`.

## Descripción (para el campo description del milestone)

### Goal

Qué estado del sistema queda habilitado al cerrar el milestone (1-2 frases).

### In scope

- Lista de capacidades/entregables incluidos.

### Out of scope

- Lo que explícitamente se difiere a otro milestone.

### Exit criteria

- [ ] Todos los issues del milestone cerrados con PR enlazado (`Closes #N`).
- [ ] CI `verify` verde en `main` y branch protection respetada.
- [ ] `SPEC.md` / `contractsVersion` actualizados si hubo cambios de contrato (R35).
- [ ] `docs/definition-of-done.md` cumplida en cada PR.
- [ ] Changelog/release notes actualizados cuando aplique.

### Tracking issues

- [ ] #N — título
- [ ] #N — título

### Release notes (al cerrar)

- Resumen de cambios por tipo (added / changed / fixed / breaking).
- Migración necesaria (si es breaking: major + codemod).

## Milestones activos de ACME-UI

| Milestone | Objetivo | Issues |
|---|---|---|
| `Workflow & Gates` | Endurecer el flujo de trabajo y los gates de calidad (CI único, DoD, plantillas, drift, seguridad, branch protection) | #1–#8 |
| `v1.0.0 — Docs & Registry Polish` | Sitio de docs con tokens/estilos correctos, smoke + screenshots y dependencias remediadas; release v1.0.0 | #9, #10, #16 |
| `v1.1 — MCP & doctor` | MCP server read-only sobre el registry + `doctor` de contraste/tokens | backlog |
| `v1.2 — CLI wrapper` | Wrapper `acme-ui` sobre `shadcn@latest` | backlog |
