# Contrato: tabs
- **Tipo:** `registry:ui` · **Archivo:** `components/ui/tabs.tsx` · **Deps:** `@radix-ui/react-tabs` · **RegDeps:** `utils`
- **API:** `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`.
- **Anatomía:** `data-slot="tabs-list"` (`h-9 rounded-lg bg-muted p-1`) > `tabs-trigger` (`data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm`) + `tabs-content`.
- **A11y:** Flechas izquierda/derecha navegan tabs, `Home`/`End` van a extremos. Estado activo sincronizable con URL (R26).
- **Checklist:**
  - [ ] Pill activo se distingue en ambos temas.
  - [ ] `focus-visible` funciona con teclado.
  - [ ] Iconos en triggers fijados a `size-4`.
