# Contrato: public-pages

- **Tipo:** `registry:block` · **Archivo:** `blocks/public-pages/page.tsx` · **Target:** `components/public-pages-block.tsx` · **RegDeps:** `utils`, `button`, `form-field`, `input`, `textarea`
- **Estructura:** `PublicPageLayout` (`<header>` público con brand/nav, `<main>` con `<article data-slot="public-page">` y header opcional título/descripción/meta, footer opcional) + `PublicDocumentPage` (secciones), `PublicContactPage` (formulario) y `PublicUnsubscribePage` (estados de baja). Sin chrome de app ni autenticación.
- **API:** `PublicPageLayout` (`brand?`, `nav?[]`, `linkComponent?`, `footer?`, `title?`, `description?`, `meta?` `{updatedAt?,effectiveDate?,version?}`, `className?`); `PublicDocumentPage` (lo anterior + `sections?: {id?,title,content}[]` o `children`); `PublicContactPage` (`onSubmit?({name,email,message})`, `isPending?`, `error?`, `success?`, `submitLabel?`); `PublicUnsubscribePage` (`state?: idle|loading|valid|invalid|expired|success|error`, `defaultEmail?`, `token?`, `onSubmit?({email})`, `onConfirm?({email,token?})`, `error?`, labels/mensajes configurables). El consumidor posee contenido legal, entidad, contacto y acciones; no hay textos legales ni marca hardcodeados.
- **Reglas:** R1–R2 (tokens semánticos), R7 (`cn()` al final), R19/R24 (estados), R29 (sin chrome de app), R30 (responsive), R26 (navegación/estado de URL los posee el consumidor). Router-neutral: `linkComponent`/`href` del consumidor, sin imports `next/*`.
- **A11y:** Un solo `<h1>` por página; secciones con `<h2>`; `<nav aria-label="Páginas públicas">`; estados de contacto/baja con `role="alert"`/`role="status"`; foco visible y teclado nativos; formularios con labels asociados vía `FormField`. Unsubscribe no revela si un email existe: solo renderiza el estado provisto por el consumidor.
- **Checklist:**
  - [ ] El consumidor puede renderizar TOS, About y Privacy con secciones/children propios y navegación entre páginas con su `linkComponent`.
  - [ ] Contact no simula envío: `onSubmit` consumer-owned, estados pending/error/success visibles y botón deshabilitado sin handler.
  - [ ] Unsubscribe maneja idle/loading/valid/invalid/expired/success/error sin éxito ni enumeración de email falsos.
  - [ ] Ningún texto legal, marca o URL de entidad está hardcodeado en el block.
