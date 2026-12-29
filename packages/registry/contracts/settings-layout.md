# Contrato: settings-layout

- **Tipo:** `registry:ui` · **Archivo:** `components/ui/settings-layout.tsx` · **RegDeps:** `utils`, `page`, `card`, `button`
- **Anatomía:** `PageContainer(max-w-4xl) > PageHeader opcional + grid [nav sticky de secciones | cards por sección] + SaveBar sticky`. El consumidor provee las secciones y el estado (`dirty`/`saving`); el layout no posee valores ni lógica de negocio.
- **API:** `title?`, `description?`, `sections: SettingsLayoutSection[]` (`{ id, label, description?, content, danger? }`), `dirty?` (default false), `saving?` (default false), `onSave?`, `onDiscard?`, `saveLabel?` (default "Guardar cambios"), `discardLabel?` (default "Descartar"), `dirtyLabel?` (default "Cambios sin guardar"), `dangerTint?` (default true), `messages?: Partial<SettingsLayoutMessages>` (`sectionsLabel` `"Secciones"`; `defaultSettingsLayoutMessages` exportado), `className?` (se fusiona con `cn()` al final).
- **Reglas:** R1–R2 (tokens semánticos), R7 (`cn()` al final), R19/R24 (estados), R29 (SaveBar sticky con `z-(--z-sticky)`), R30 (grid adaptable). No incluye navegación por router ni persistencia; el consumidor decide guardar/descartar.
- **Estados & A11y:** SaveBar sticky visible solo con `dirty`; `Button loading={saving}` y `disabled` sin `onSave`/mientras guarda; secciones `danger` usan borde `border-destructive/40` y tinte opcional `bg-destructive/10`. `<nav aria-label={messages?.sectionsLabel ?? "Secciones"}>` con `aria-current="true"` en la sección activa; scrollspy con `IntersectionObserver` sobre ids de sección; SaveBar con texto visible y botones nativos; foco visible heredado de `Button`.
- **Checklist:**
  - [ ] La nav marca `aria-current` al hacer click y al hacer scroll (scrollspy).
  - [ ] El SaveBar solo aparece con `dirty`; `Descartar` llama `onDiscard`; `Guardar` llama `onSave` y muestra loading con `saving`.
  - [ ] Secciones `danger` respetan `dangerTint` y el título usa `text-destructive`.
  - [ ] `title`/`description` son opcionales; sin ellos no se renderiza header.
