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
4. Si hay fix razonable, abrir/añadir al issue de remediación (#11) y actualizar
   esta tabla al actualizar dependencias.

## Aceptados en línea base (2026-12-23)

Estado actual de `pnpm audit --prod`: 52 advisories (Next 16.0.0,
sharp, postcss transitivos). La remediación (upgrade de Next a 16.5.x y
dependencias transitivas) está en el issue #11 fuera del alcance de #6.

| Advisory | Módulo | Severidad | Justificación | Revisado |
|---|---|---|---|---|
| [GHSA-9qr9-h5gf-34mp](https://github.com/advisories/GHSA-9qr9-h5gf-34mp) | next | critical | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-w37m-7fhw-fmv9](https://github.com/advisories/GHSA-w37m-7fhw-fmv9) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-mwv6-3258-q52c](https://github.com/advisories/GHSA-mwv6-3258-q52c) | next | high | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-9g9p-9gw9-jx7f](https://github.com/advisories/GHSA-9g9p-9gw9-jx7f) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-h25m-26qc-wcjf](https://github.com/advisories/GHSA-h25m-26qc-wcjf) | next | high | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-ggv3-7p47-pfv8](https://github.com/advisories/GHSA-ggv3-7p47-pfv8) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-3x4c-7xq6-9pq8](https://github.com/advisories/GHSA-3x4c-7xq6-9pq8) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-5f7q-jpqc-wp7h](https://github.com/advisories/GHSA-5f7q-jpqc-wp7h) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-q4gf-8mx6-v5v3](https://github.com/advisories/GHSA-q4gf-8mx6-v5v3) | next | high | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-qx2v-qp2m-jg93](https://github.com/advisories/GHSA-qx2v-qp2m-jg93) | postcss | moderate | Build-time, CSS de primera parte (PostCSS). Remediar → follow-up #11. | 2026-12-23 |
| [GHSA-8h8q-6873-q5fj](https://github.com/advisories/GHSA-8h8q-6873-q5fj) | next | high | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-3g8h-86w9-wvmq](https://github.com/advisories/GHSA-3g8h-86w9-wvmq) | next | low | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-ffhc-5mcf-pf4q](https://github.com/advisories/GHSA-ffhc-5mcf-pf4q) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-vfv6-92ff-j949](https://github.com/advisories/GHSA-vfv6-92ff-j949) | next | low | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-gx5p-jg67-6x7h](https://github.com/advisories/GHSA-gx5p-jg67-6x7h) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-mg66-mrh9-m8jx](https://github.com/advisories/GHSA-mg66-mrh9-m8jx) | next | high | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-h64f-5h5j-jqjh](https://github.com/advisories/GHSA-h64f-5h5j-jqjh) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-c4j6-fc7j-m34r](https://github.com/advisories/GHSA-c4j6-fc7j-m34r) | next | high | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-492v-c6pp-mqqv](https://github.com/advisories/GHSA-492v-c6pp-mqqv) | next | high | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-wfc6-r584-vfw7](https://github.com/advisories/GHSA-wfc6-r584-vfw7) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-267c-6grr-h53f](https://github.com/advisories/GHSA-267c-6grr-h53f) | next | high | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-36qx-fr4f-26g5](https://github.com/advisories/GHSA-36qx-fr4f-26g5) | next | high | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-f88m-g3jw-g9cj](https://github.com/advisories/GHSA-f88m-g3jw-g9cj) | sharp | high | Transitiva de Next (procesamiento de imágenes de docs). Sin imágenes subidas por usuarios. Remediar → follow-up #11. | 2026-12-23 |
| [GHSA-6gpp-xcg3-4w24](https://github.com/advisories/GHSA-6gpp-xcg3-4w24) | next | high | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-m99w-x7hq-7vfj](https://github.com/advisories/GHSA-m99w-x7hq-7vfj) | next | high | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-89xv-2m56-2m9x](https://github.com/advisories/GHSA-89xv-2m56-2m9x) | next | high | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-68g3-v927-f742](https://github.com/advisories/GHSA-68g3-v927-f742) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-4633-3j49-mh5q](https://github.com/advisories/GHSA-4633-3j49-mh5q) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-4c39-4ccg-62r3](https://github.com/advisories/GHSA-4c39-4ccg-62r3) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-p9j2-gv94-2wf4](https://github.com/advisories/GHSA-p9j2-gv94-2wf4) | next | high | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-q8wf-6r8g-63ch](https://github.com/advisories/GHSA-q8wf-6r8g-63ch) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-955p-x3mx-jcvp](https://github.com/advisories/GHSA-955p-x3mx-jcvp) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-6g55-p6wh-862q](https://github.com/advisories/GHSA-6g55-p6wh-862q) | postcss | high | Build-time, CSS de primera parte (PostCSS). Remediar → follow-up #11. | 2026-12-23 |
| [GHSA-fxqj-rqcc-2cmp](https://github.com/advisories/GHSA-fxqj-rqcc-2cmp) | postcss | moderate | Build-time, CSS de primera parte (PostCSS). Remediar → follow-up #11. | 2026-12-23 |
| [GHSA-r28c-9q8g-f849](https://github.com/advisories/GHSA-r28c-9q8g-f849) | postcss | high | Build-time, CSS de primera parte (PostCSS). Remediar → follow-up #11. | 2026-12-23 |
| [GHSA-p293-qw3h-jr36](https://github.com/advisories/GHSA-p293-qw3h-jr36) | next | critical | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-rgj7-g3m4-5g8c](https://github.com/advisories/GHSA-rgj7-g3m4-5g8c) | sharp | high | Transitiva de Next (procesamiento de imágenes de docs). Sin imágenes subidas por usuarios. Remediar → follow-up #11. | 2026-12-23 |
| [GHSA-2xp9-vwfh-vxw4](https://github.com/advisories/GHSA-2xp9-vwfh-vxw4) | next | critical | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-wq5f-xc86-pv6w](https://github.com/advisories/GHSA-wq5f-xc86-pv6w) | sharp | high | Transitiva de Next (procesamiento de imágenes de docs). Sin imágenes subidas por usuarios. Remediar → follow-up #11. | 2026-12-23 |
| [GHSA-4jqv-mc3x-m676](https://github.com/advisories/GHSA-4jqv-mc3x-m676) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-39w2-rjm5-chcv](https://github.com/advisories/GHSA-39w2-rjm5-chcv) | next | low | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-f87g-xv8r-7p7x](https://github.com/advisories/GHSA-f87g-xv8r-7p7x) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-mcj8-r9mp-w47p](https://github.com/advisories/GHSA-mcj8-r9mp-w47p) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-cjq9-62q9-8jv4](https://github.com/advisories/GHSA-cjq9-62q9-8jv4) | next | high | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-2464-fhr4-w9xw](https://github.com/advisories/GHSA-2464-fhr4-w9xw) | next | critical | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-p3m5-59mp-jv5r](https://github.com/advisories/GHSA-p3m5-59mp-jv5r) | next | high | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-673q-mjm6-r5xr](https://github.com/advisories/GHSA-673q-mjm6-r5xr) | next | critical | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-26hh-7cqf-hhc6](https://github.com/advisories/GHSA-26hh-7cqf-hhc6) | next | high | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-7qx7-33qx-rqx2](https://github.com/advisories/GHSA-7qx7-33qx-rqx2) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-f3mh-rxg3-f5g2](https://github.com/advisories/GHSA-f3mh-rxg3-f5g2) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-pc58-hwjq-p385](https://github.com/advisories/GHSA-pc58-hwjq-p385) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
| [GHSA-rhh4-g77r-r9qj](https://github.com/advisories/GHSA-rhh4-g77r-r9qj) | next | moderate | Línea base aceptada (solo docs estático, sin input no confiable de usuario final). Remediar con upgrade de Next → follow-up #11. | 2026-12-23 |
