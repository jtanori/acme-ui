# Contrato: tabs
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/tabs.tsx` · **Deps:** `@radix-ui/react-tabs` · **RegDeps:** `utils`
- **API:** `Tabs`, `TabsList` (`variant: "segmented" | "underline"`, default `segmented`; expone `tabsListVariants` R12), `TabsTrigger`, `TabsContent`. `data-variant` en la lista activa los overrides `group-data-[variant=underline]:*` del trigger (texto primario + barra inferior de 2px en activo, sin fondo ni sombra).
- **Anatomía:** `data-slot="tabs-list"` segmentada (`h-9 rounded-lg bg-muted p-1`) o subrayada (`h-10 items-end gap-2 border-b border-border bg-transparent p-0`; el consumidor añade `w-full` si la baseline debe abarcar el contenedor) > `tabs-trigger` (`data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm`; en underline: `text-primary` + `border-primary` 2px abajo) + `tabs-content`. Contadores dentro del trigger: componer con `Badge` (p. ej. `defaultSoft`).
- **A11y:** Flechas izquierda/derecha navegan tabs, `Home`/`End` van a extremos. Estado activo sincronizable con URL (R26).
- **Checklist:**
  - [ ] Pill activo se distingue en ambos temas.
  - [ ] `focus-visible` funciona con teclado (anillo crisp `ring-2` + `ring-offset-2`, no halo). En la variante `underline` el anillo usa `ring-offset-0`: el trigger apoya sobre el `border-b` de la lista y un offset lo taparía y se saldría del contenedor.
  - [ ] Iconos en triggers fijados a `size-4`.
