---
name: Component Proposal
about: Proponer un nuevo componente o block
title: "[Component] "
labels: ["type: feature", "status: needs-review"]
---

## Nombre propuesto

<!-- ej. Combobox, Sheet, DataTable -->

## Tipo

- [ ] Átomo (registry:ui)
- [ ] Molécula (registry:ui)
- [ ] Componente complejo (registry:component)
- [ ] Block/Arquetipo (registry:block)

## Problema que resuelve

<!-- ¿Qué patrón de UI necesita estandarización? -->

## Anatomía propuesta

<!-- Subcomponentes y data-slots -->

```
<Component>
  <ComponentHeader data-slot="..." />
  <ComponentContent data-slot="..." />
</Component>
```

## Matriz de variantes (CVA)

| Variante | Valores | Default |
|----------|---------|---------|
| variant | default, outline, ... | default |
| size | sm, default, lg | default |

## Estados sistémicos

- [ ] `pending` (skeleton con geometría)
- [ ] `error` (ErrorState + retry)
- [ ] `empty` (Empty + CTA contextual)
- [ ] `success` (filled)
- [ ] `disabled` / `readonly`
- [ ] Permisos parciales

## Accesibilidad

- [ ] Roles ARIA correctos
- [ ] Navegación por teclado definida
- [ ] `aria-*` wiring en moléculas
- [ ] `prefers-reduced-motion` respetado

## Dependencias

<!-- Headless: Radix X, npm: Y, registryDeps: Z -->

## ¿Es breaking?

- [ ] No, es aditivo
- [ ] Sí, cambia contrato existente (requiere major bump)
