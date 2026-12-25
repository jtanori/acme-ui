---
"@acme/registry": minor
---

Add opaque `--primary-hover` semantic token calibrated for R5 (light ~6.38:1, dark ~6.85:1) and use it for the default Button hover with a `--primary` fallback for themes without the new token, keeping Stitch primary `#3061EF` / `#4B82FF` unchanged; extend contrast check to verify hover pair and theme-base parity.
