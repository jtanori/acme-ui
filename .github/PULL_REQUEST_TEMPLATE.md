## ¿Qué cambia este PR?

<!-- Describe el cambio en 1-2 frases -->

## Tipo de cambio

- [ ] Bug fix (non-breaking change que arregla un issue)
- [ ] Nuevo componente/block (non-breaking)
- [ ] Token/tema change (non-breaking)
- [ ] Breaking change (renombra data-slot, elimina variante, cambia API pública)
- [ ] Documentación

## ¿Qué contratos toca?

<!-- Lista los archivos en packages/registry/contracts/ afectados -->

## Checklist R1-R35

<!-- Marca las reglas aplicables y verifica que se cumplen -->

- [ ] **R1**: Solo tokens semánticos, sin hex ni primitivos en componentes
- [ ] **R3**: Theming funciona en light y dark (remapeo en .dark)
- [ ] **R5**: Contraste verificado (≥4.5:1 para muted-foreground)
- [ ] **R7**: `className` mergea al final con `cn()`
- [ ] **R8**: `forwardRef` + spread de props nativas
- [ ] **R9**: Estados expresados con atributos (`aria-*`, `data-*`)
- [ ] **R11**: `data-slot` presente y estable en cada subcomponente
- [ ] **R15**: Z-index usa tiers del sistema (`z-(--z-*)`)
- [ ] **R19**: Orden de resolución `pending > error > empty > success`
- [ ] **R22**: ErrorState lleva `onRetry`
- [ ] **R24**: Skeletons replican geometría real
- [ ] **R32**: `registryDependencies` completas y topológicas
- [ ] **R33**: Temas instalan sin tocar componentes

## Screenshots / Videos

<!-- Light y dark mode. Si aplica, antes/después -->

## Verificación local

```bash
pnpm install
pnpm check:all        # debe pasar
pnpm dev              # verificar en http://localhost:3000
```

## contractsVersion

- [ ] Este PR requiere bump de `contractsVersion` en SPEC.md
- [ ] Si es breaking: he añadido entry a `.changeset/` con `major`
