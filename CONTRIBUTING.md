# Contribuir a ACME-UI

## Antes de empezar

1. Lee [SPEC.md](./SPEC.md) — las reglas R1–R35 son inviolables
2. Revisa los [contracts](./packages/registry/contracts/) existentes
3. Ejecuta `pnpm check:all` — debe pasar en tu máquina

## Flujo

1. Crea rama desde `main`: `feat/nombre` o `fix/nombre`
2. Haz cambios en `packages/registry/`
3. Añade/actualiza el contrato en `contracts/<nombre>.md`
4. Verifica: `pnpm check:all`
5. PR con template completo

## Checklist de review

Los revisores verifican:

- [ ] **R1**: Sin hex ni primitivos en componentes
- [ ] **R3**: Funciona en light y dark
- [ ] **R5**: Contraste verificado
- [ ] **R7**: `cn()` al final, consumidor gana
- [ ] **R8**: `forwardRef` + spread
- [ ] **R11**: `data-slot` estable
- [ ] **R15**: Z-index por tiers
- [ ] **R19**: Orden de estados correcto
- [ ] **R32**: `registryDependencies` completas
- [ ] Contrato actualizado si cambió API

## Versionado

Usamos [changesets](https://github.com/changesets/changesets).

```bash
pnpm changeset        # crea entry en .changeset/
```

- `patch`: cambio de valor, mismo nombre
- `minor`: nuevo token/componente (aditivo)
- `major`: breaking change (renombra data-slot, elimina variante)
