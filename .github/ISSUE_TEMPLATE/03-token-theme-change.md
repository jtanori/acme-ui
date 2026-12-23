---
name: Token/Theme Change
about: Proponer cambio en tokens o tema
title: "[Token] "
labels: ["type: token", "status: needs-review"]
---

## Token(s) afectado(s)

<!-- ej. --primary, --radius, --shadow-md -->

## Cambio propuesto

### Light

| Token | Valor actual | Valor propuesto |
|-------|-----------|---------------|
| `--primary` | `oklch(...)` | `oklch(...)` |

### Dark

| Token | Valor actual | Valor propuesto |
|-------|-----------|---------------|
| `--primary` | `oklch(...)` | `oklch(...)` |

## Verificación de contraste (R5)

| Combinación | Contraste actual | Contraste propuesto | Mínimo |
|-------------|----------------|---------------------|--------|
| `primary/primary-foreground` | | | ≥4.5:1 |
| `muted-foreground/background` | | | ≥4.5:1 |

## Impacto en surfaces

<!-- ¿Cambia la jerarquía de niveles 0-3? -->

## ¿Afecta a componentes existentes?

- [ ] No, es cambio de tema puro
- [ ] Sí, requiere ajuste en componentes (listar)

## contractsVersion

- [ ] Patch (cambio de valor, mismo nombre)
- [ ] Minor (nuevo token semántico)
- [ ] Major (renombra/elimina token)
