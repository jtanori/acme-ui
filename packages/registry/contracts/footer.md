# Contrato: footer
- **Tipo:** `registry:block` · **Archivos:** `blocks/footer/page.tsx` · **Deps:** `lucide-react` · **RegDeps:** `button`, `input`, `label`
- **Estructura:** `<footer data-slot="footer">` con `bg-muted/20` y `border-t`: bloque de marca (nombre + resumen + redes), tres columnas de enlaces (`nav` por columna) y fila inferior con formulario de boletín y línea legal.
- **Reglas:** R1 (un `nav` por columna, con `aria-label` igual a su título), R2 (`bg-muted/20` con `text-muted-foreground`), R30. Cierra una página pública; el pie de una app autenticada es una barra mínima y no necesita este block.
- **A11y:** Cada columna es un `<nav aria-label="Producto">` etc., así que los lectores de pantalla listan las columnas por nombre. El boletín es un `<form>` real con `<Label htmlFor>`, `type="email"` + `required` (validación nativa accesible) y un `role="status"` que anuncia el resultado sin mover el foco. Las redes son enlaces con `aria-label` y `aria-hidden` en el icono. `lucide-react` ya no trae iconos de marca (GitHub, X, LinkedIn…), así que `socials[].icon` ofrece un set genérico (`globe`, `mail`, `rss`, `share`, `at`) y, si no se indica, se muestra el nombre abreviado — nunca un hueco vacío.
- **Checklist:**
  - [ ] Con teclado: columnas, redes y boletín en orden de lectura; `Enter` envía el formulario.
  - [ ] El estado del boletín se anuncia (`role="status"`) y no depende solo del color.
  - [ ] A 320 px las columnas se apilan sin scroll horizontal.
