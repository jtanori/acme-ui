# Contrato: navbar
- **Tipo:** `registry:block` · **Archivos:** `blocks/navbar/page.tsx` · **Deps:** `lucide-react` · **RegDeps:** `button`, `navigation-menu`, `sheet`
- **Estructura:** `<header data-slot="navbar">` sticky (`top-0 z-(--z-header) bg-background/80 backdrop-blur-md border-b`, R29) > marca + `NavigationMenu` (desktop, `hidden md:flex`) + CTA + `Sheet` lateral para móvil. Los enlaces con submenú se declaran como datos (`items[].links`), no como JSX: el block decide el layout, el consumidor decide el contenido.
- **Reglas:** R15 (el header queda por debajo de overlays, modales y toasts), R29 (sticky con z-tier propio y blur), R30 (adaptación móvil contractual: la navegación no desaparece, pasa a `Sheet`). **No** es el header de una app autenticada (block `header`) ni el encabezado de una página (`PageHeader` del componente `page`). API: `brand?`, `brandHref?` (destino de la marca; default `/`), `items?`, `ctaLabel?`, `ctaHref?`, `secondaryCta?`, `navLabel?`. `DEFAULT_ITEMS`/CTAs son defaults de demo: el consumidor debe pasar sus destinos reales; no implican navegación real por sí solos.
- **A11y:** El `<header>` es el landmark `banner` de la página (uno solo: no anidar otro `header` de nivel superior). `navLabel` (`aria-label`, por defecto "Navegación del sitio") nombra cada navegación: dos navbar en la misma página necesitan nombres distintos o axe marca `landmark-unique`. En móvil el `Sheet` aporta el diálogo con foco atrapado, `Esc` y retorno de foco al disparador (que lleva `aria-label="Abrir menú"`).
- **Checklist:**
  - [ ] `Tab` recorre marca, enlaces, CTA y disparador móvil; el submenú abre con `Enter`/flechas y cierra con `Esc`.
  - [ ] En <768 px la navegación aparece en la `Sheet`, con los mismos enlaces y el CTA.
  - [ ] El CTA no es solo color: texto explícito y foco visible.
  - [ ] Un solo `banner` en la página (no anidar este block dentro de otro `header`).
