# Contrato: avatar
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/avatar.tsx` · **Deps:** `@radix-ui/react-avatar` · **RegDeps:** `utils`
- **API:** `Avatar`, `AvatarImage`, `AvatarFallback`, `AvatarBadge` (punto de estado `size-2.5 rounded-full bg-success ring-2 ring-background` en la esquina inferior derecha; color sobreescribible vía `className`).
- **Anatomía:** `data-slot="avatar"` (`size-8 rounded-full overflow-hidden`) > `data-slot="avatar-image"` (`aspect-square size-full object-cover`) + `data-slot="avatar-fallback"` (`bg-muted text-xs font-medium`).
- **Estados & A11y:** `AvatarImage` requiere `alt`. Si la imagen falla o carga, Radix muestra `AvatarFallback` sin parpadeo.
- **Checklist:**
  - [ ] Fallback renderiza iniciales centradas cuando `src` falla.
  - [ ] Tamaño sobreescribible vía `className` en `Avatar`.
