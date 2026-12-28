export type AgentScenario = {
  id: string;
  title: string;
  summary: string;
  goal: string;
  whenToUse: string[];
  install: string[];
  reads: string[];
  blocks: string[];
  components: string[];
  sections: string[];
  rules: string[];
  acceptance: string[];
  pitfalls: string[];
  promptTemplate: string;
};

export const AGENT_SCENARIOS: AgentScenario[] = [
  {
    id: "landing-page",
    title: "Landing page pública",
    summary: "Landing pública con navbar, hero, secciones de contenido y footer usando bloques y componentes ACME-UI.",
    goal: "Construir una landing page pública para {pageName} con ACME-UI, profesional en claro y oscuro, responsive y accesible.",
    whenToUse: [
      "Necesitas una página de marketing o presentación de producto.",
      "Quieres navbar + hero + secciones + footer con navegación y CTAs reales.",
    ],
    install: [
      "npx shadcn@latest add @acme/theme-base",
      "npx shadcn@latest add @acme/navbar @acme/footer @acme/button @acme/card @acme/badge",
    ],
    reads: [
      "/llms.txt",
      "/agent/agent-rules.md",
      "/docs/blocks/navbar/docs",
      "/docs/blocks/footer/docs",
      "/r/contracts.json",
    ],
    blocks: ["navbar", "footer"],
    components: ["button", "card", "badge"],
    sections: [
      "Navbar sticky con marca, enlaces de navegación y CTA principal; adapta los enlaces a las rutas reales de mi app y usa mi componente de enlace si existe.",
      "Hero con titular, subtítulo, CTA primaria/secundaria y bloque visual; el hero puede ser composición propia con tokens.",
      "3–4 secciones de contenido (features, prueba social o pricing) usando Card.",
      "Footer con columnas de enlaces y fila legal; pasa mi marca y contenido real (no dejes textos demo de ACME-UI).",
    ],
    rules: [
      "Solo tokens semánticos (`bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`…); nada de hex/primitivas.",
      "Superficies Nivel 1 (`Card`), foco visible y z-tiers del sistema.",
      "No edites componentes/bloques upstream; personaliza con props, `className` y wrappers propios (R34).",
      "No inventes testimonios, métricas ni logos: usa placeholders claramente marcados o datos que yo proporcione.",
    ],
    acceptance: [
      "`typecheck` y `build` pasan.",
      "Navbar móvil abre/cierra con teclado y foco visible.",
      "Contraste correcto en claro y oscuro; axe sin violaciones en la página.",
      "Sin textos demo de ACME-UI ni enlaces `#` en CTAs/navegación principal.",
    ],
    pitfalls: [
      "No dejes los enlaces demo del navbar/footer apuntando a `#`.",
      "No sustituyas los bloques por markup paralelo sin justificarlo.",
      "No uses colores hardcodeados para el hero o el gradiente.",
    ],
    promptTemplate: `# Objetivo
Construye una landing page pública para {pageName} usando ACME-UI. Debe verse profesional en claro y oscuro, ser responsive y accesible.

# Contexto del consumidor
{notes}

# Antes de empezar
Lee {registryUrl}/llms.txt y {registryUrl}/agent/agent-rules.md. Consulta los contratos de navbar, footer, button, card y badge en {registryUrl}/r/contracts.json y su documentación en /docs/blocks/navbar/docs y /docs/blocks/footer/docs.

# Instalación
- npx shadcn@latest add @acme/theme-base
- npx shadcn@latest add @acme/navbar @acme/footer @acme/button @acme/card @acme/badge
Si el namespace @acme no está configurado, usa {registryUrl}/r/<name>.json.

# Especificación
- Navbar sticky con marca, enlaces de navegación y CTA principal; adapta los enlaces a las rutas reales de mi app y usa mi componente de enlace si existe.
- Hero con titular, subtítulo, CTA primaria/secundaria y un bloque visual.
- 3–4 secciones de contenido (features, prueba social o pricing) con Card.
- Footer con columnas de enlaces y fila legal; pasa mi marca y contenido real (no dejes textos demo de ACME-UI).
- Si mi app ya tiene router, respeta su navegación; no asumas Next.js.

# Reglas
- Solo tokens semánticos (bg-background, bg-card, text-foreground, text-muted-foreground, border-border, etc.); nada de hex/primitivas.
- Superficies Nivel 1 (Card) y foco visible; z-tiers del sistema.
- No edites componentes/bloques upstream; personaliza con props, className y wrappers propios (R34).
- No inventes testimonios, métricas ni logos: usa placeholders claramente marcados o datos que yo proporcione.

# Aceptación
- typecheck y build pasan.
- Navbar móvil abre/cierra con teclado y foco visible.
- Contraste correcto en claro y oscuro; axe sin violaciones en la página.
- Sin textos demo de ACME-UI ni enlaces # en CTAs/navegación principal.`,
  },
  {
    id: "app-dashboard",
    title: "App autenticada + dashboard",
    summary: "Shell de aplicación con sidebar/header y dashboard de KPIs, gráfica y actividad usando bloques ACME-UI.",
    goal: "Construir una app autenticada para {pageName} con shell de navegación y dashboard de resumen.",
    whenToUse: [
      "Necesitas un área privada con navegación lateral y cabecera sticky.",
      "Quieres un dashboard inicial con KPIs, gráfica y actividad reciente.",
    ],
    install: [
      "npx shadcn@latest add @acme/theme-base",
      "npx shadcn@latest add @acme/shell @acme/dashboard @acme/page @acme/data-state @acme/card @acme/badge",
    ],
    reads: [
      "/llms.txt",
      "/agent/agent-rules.md",
      "/docs/blocks/shell/docs",
      "/docs/blocks/dashboard/docs",
      "/r/contracts.json",
    ],
    blocks: ["shell", "dashboard"],
    components: ["page", "data-state", "card", "badge", "progress", "scroll-area", "skeleton"],
    sections: [
      "ShellLayout con AppSidebar (grupos/items reales) y SiteHeader (breadcrumbs/ruta activa) usando linkComponent de mi router y activePath real.",
      "Dashboard con KPIs, serie mensual, actividad reciente y facturas opcionales; los datos vienen de mi API/estado, no de mocks.",
      "Estados pending > error > empty > success con DataState y skeleton que replica geometría.",
      "Si mi app ya tiene router/estado, respeta su navegación; no asumas Next.js.",
    ],
    rules: [
      "Tokens semánticos y superficies Nivel 0/1; z-tiers del sistema para header sticky.",
      "No simules métricas, actividad ni facturas; usa datos reales o estados vacíos honestos.",
      "R27 scroll explícito, R29 sticky con blur/z-tier, R30 adaptación móvil.",
      "No edites bloques upstream; adapta por props/wrappers (R34).",
    ],
    acceptance: [
      "`typecheck` y `build` pasan.",
      "Navegación lateral colapsa/expande y funciona en móvil con foco visible.",
      "Estados pending/error/empty/success visibles y verificables.",
      "axe sin violaciones en claro y oscuro.",
    ],
    pitfalls: [
      "No dejes rutas o usuarios demo hardcodeados en el shell.",
      "No sustituyas DataState por condicionales ad-hoc sin estados.",
      "No uses métricas inventadas para llenar el dashboard.",
    ],
    promptTemplate: `# Objetivo
Construye el área autenticada de {pageName} con ACME-UI: shell de navegación + dashboard inicial.

# Contexto del consumidor
{notes}

# Antes de empezar
Lee {registryUrl}/llms.txt y {registryUrl}/agent/agent-rules.md. Consulta /docs/blocks/shell/docs, /docs/blocks/dashboard/docs y los contratos en {registryUrl}/r/contracts.json.

# Instalación
- npx shadcn@latest add @acme/theme-base
- npx shadcn@latest add @acme/shell @acme/dashboard @acme/page @acme/data-state @acme/card @acme/badge
Si el namespace @acme no está configurado, usa {registryUrl}/r/<name>.json.

# Especificación
- ShellLayout con AppSidebar (grupos/items reales) y SiteHeader (breadcrumbs/ruta activa) usando linkComponent de mi router y activePath real.
- Dashboard con KPIs, serie mensual, actividad reciente y facturas opcionales; los datos vienen de mi API/estado, no de mocks.
- Estados pending > error > empty > success con DataState y skeleton que replica geometría.
- Si mi app ya tiene router/estado, respeta su navegación; no asumas Next.js.

# Reglas
- Tokens semánticos y superficies Nivel 0/1; z-tiers del sistema para header sticky.
- No simules métricas, actividad ni facturas; usa datos reales o estados vacíos honestos.
- R27 scroll explícito, R29 sticky con blur/z-tier, R30 adaptación móvil.
- No edites bloques upstream; adapta por props/wrappers (R34).

# Aceptación
- typecheck y build pasan.
- Navegación lateral colapsa/expande y funciona en móvil con foco visible.
- Estados pending/error/empty/success visibles y verificables.
- axe sin violaciones en claro y oscuro.`,
  },
  {
    id: "crud-admin",
    title: "CRUD / admin con data table",
    summary: "Panel CRUD con búsqueda, filtros, selección múltiple, acciones masivas, paginación server-side y estados completos.",
    goal: "Construir un panel de administración CRUD para {pageName} con búsqueda, filtro por estado, selección múltiple, acciones masivas y paginación server-side.",
    whenToUse: [
      "Necesitas listar y gestionar una entidad con filtros y paginación.",
      "Quieres estados completos y una tabla accesible con acciones masivas.",
    ],
    install: [
      "npx shadcn@latest add @acme/theme-base",
      "npx shadcn@latest add @acme/crud @acme/table @acme/pagination @acme/checkbox @acme/dropdown-menu @acme/data-state @acme/empty @acme/alert-dialog",
    ],
    reads: [
      "/llms.txt",
      "/agent/agent-rules.md",
      "/docs/guides/data-table",
      "/docs/blocks/crud/docs",
      "/r/contracts.json",
    ],
    blocks: ["crud"],
    components: ["table", "pagination", "checkbox", "dropdown-menu", "data-state", "empty", "alert-dialog"],
    sections: [
      "Usa CrudPage o compón la receta data-table; conecta búsqueda, filtro de estado y página a la URL/estado de mi router (no estado local escondido).",
      "Define un adapter params -> { rows, total } que llame a mi API real; no uses datos mock ni simules éxito.",
      "Estados obligatorios en orden: pending (Skeleton con geometría), error (ErrorState con retry), empty (distinguir sin datos vs sin resultados de filtro) y success.",
      "Selección por IDs, checkbox indeterminate en header, barra de acciones masivas real y confirmación destructiva con AlertDialog.",
      "Paginación con Pagination y aria-current; labels en español salvo que pida copy localizable (messages).",
    ],
    rules: [
      "Tokens semánticos y superficies ACME; nada de hex ni clases arbitrarias.",
      "R19/R20/R26/R28; a11y completa (teclado, foco, aria-labels con nombre).",
      "No edites componentes/bloques upstream (R34); adapta datos/columnas por props.",
    ],
    acceptance: [
      "`typecheck` y `build` pasan; búsqueda/filtro resetean página a 1.",
      "Empty por filtro ofrece limpiar filtros; empty real ofrece crear.",
      "La URL refleja q, status y page; recarga/atrás restauran estado.",
      "axe sin violaciones y foco visible en todos los controles.",
    ],
    pitfalls: [
      "No filtres u ordenes solo la página visible en cliente si la paginación es server-side.",
      "No uses confirmaciones nativas ni borres sin AlertDialog.",
      "No dejes datos mock en producción.",
    ],
    promptTemplate: `# Objetivo
Construye un panel de administración CRUD para {pageName} con búsqueda, filtro por estado, selección múltiple, acciones masivas y paginación server-side.

# Contexto del consumidor
{notes}

# Antes de empezar
Lee {registryUrl}/llms.txt, {registryUrl}/agent/agent-rules.md y /docs/guides/data-table. Consulta los contratos de crud, table, pagination, checkbox, dropdown-menu, data-state, alert-dialog y empty en {registryUrl}/r/contracts.json.

# Instalación
- npx shadcn@latest add @acme/theme-base
- npx shadcn@latest add @acme/crud @acme/table @acme/pagination @acme/checkbox @acme/dropdown-menu @acme/data-state @acme/empty @acme/alert-dialog
Si el namespace @acme no está configurado, usa {registryUrl}/r/<name>.json.

# Especificación
- Usa CrudPage o compón la receta data-table; conecta búsqueda, filtro de estado y página a la URL/estado de mi router (no estado local escondido).
- Define un adapter params -> { rows, total } que llame a mi API real; no uses datos mock ni simules éxito.
- Estados obligatorios en orden: pending (Skeleton con geometría), error (ErrorState con retry), empty (distinguir sin datos vs sin resultados de filtro) y success.
- Selección por IDs, checkbox indeterminate en header, barra de acciones masivas real y confirmación destructiva con AlertDialog.
- Paginación con Pagination y aria-current; labels en español salvo que pida copy localizable (messages).

# Reglas
- Tokens semánticos y superficies ACME; nada de hex ni clases arbitrarias.
- R19/R20/R26/R28; a11y completa (teclado, foco, aria-labels con nombre).
- No edites componentes/bloques upstream (R34); adapta datos/columnas por props.

# Aceptación
- typecheck y build pasan; búsqueda/filtro resetean página a 1.
- Empty por filtro ofrece limpiar filtros; empty real ofrece crear.
- La URL refleja q, status y page; recarga/atrás restauran estado.
- axe sin violaciones y foco visible en todos los controles.`,
  },
  {
    id: "settings",
    title: "Settings / configuración",
    summary: "Página de configuración con secciones, navegación por anclas, save bar sticky y zona de peligro confirmada.",
    goal: "Construir una página de configuración para {pageName} con secciones y guardado controlado.",
    whenToUse: [
      "Necesitas editar perfil, notificaciones, apariencia o facturación.",
      "Quieres save/discard con cambios sucios y confirmación destructiva.",
    ],
    install: [
      "npx shadcn@latest add @acme/theme-base",
      "npx shadcn@latest add @acme/settings-layout @acme/settings @acme/form-field @acme/input @acme/textarea @acme/switch @acme/slider @acme/badge @acme/progress",
    ],
    reads: [
      "/llms.txt",
      "/agent/agent-rules.md",
      "/docs/blocks/settings/docs",
      "/docs/components/settings-layout",
      "/r/contracts.json",
    ],
    blocks: ["settings"],
    components: ["settings-layout", "form-field", "input", "textarea", "switch", "slider", "badge", "progress"],
    sections: [
      "Usa SettingsBlock con initialValues/onSave reales o SettingsLayout con secciones propias si mi modelo difiere.",
      "SaveBar visible solo cuando hay cambios; descartar restaura últimos valores guardados.",
      "Zona de peligro solo si existe onDelete y confirmación obligatoria con AlertDialog.",
      "Apariencia/densidad/notificaciones controladas por estado consumer; sin persistencia simulada.",
    ],
    rules: [
      "Tokens semánticos y superficies ACME; estados dirty/saving reales.",
      "R19/R28/R30; foco visible y teclado en todos los controles.",
      "No edites bloques upstream; personaliza con props/sections/wrappers (R34).",
    ],
    acceptance: [
      "`typecheck` y `build` pasan.",
      "Cambiar un campo muestra SaveBar; descartar restaura; guardar persiste en mi handler.",
      "Zona de peligro pide confirmación y no se muestra sin onDelete.",
      "axe sin violaciones en claro y oscuro.",
    ],
    pitfalls: [
      "No dejes valores persistidos en localStorage si mi backend es la fuente de verdad.",
      "No muestres SaveBar en estado limpio.",
      "No elimines sin confirmación.",
    ],
    promptTemplate: `# Objetivo
Construye la página de configuración de {pageName} con ACME-UI, con secciones y guardado controlado.

# Contexto del consumidor
{notes}

# Antes de empezar
Lee {registryUrl}/llms.txt y {registryUrl}/agent/agent-rules.md. Consulta /docs/blocks/settings/docs, /docs/components/settings-layout y los contratos en {registryUrl}/r/contracts.json.

# Instalación
- npx shadcn@latest add @acme/theme-base
- npx shadcn@latest add @acme/settings-layout @acme/settings @acme/form-field @acme/input @acme/textarea @acme/switch @acme/slider @acme/badge @acme/progress
Si el namespace @acme no está configurado, usa {registryUrl}/r/<name>.json.

# Especificación
- Usa SettingsBlock con initialValues/onSave reales o SettingsLayout con secciones propias si mi modelo difiere.
- SaveBar visible solo cuando hay cambios; descartar restaura últimos valores guardados.
- Zona de peligro solo si existe onDelete y confirmación obligatoria con AlertDialog.
- Apariencia/densidad/notificaciones controladas por estado consumer; sin persistencia simulada.

# Reglas
- Tokens semánticos y superficies ACME; estados dirty/saving reales.
- R19/R28/R30; foco visible y teclado en todos los controles.
- No edites bloques upstream; personaliza con props/sections/wrappers (R34).

# Aceptación
- typecheck y build pasan.
- Cambiar un campo muestra SaveBar; descartar restaura; guardar persiste en mi handler.
- Zona de peligro pide confirmación y no se muestra sin onDelete.
- axe sin violaciones en claro y oscuro.`,
  },
  {
    id: "auth-onboarding",
    title: "Auth y onboarding",
    summary: "Flujo de acceso (login, registro, recuperación, verificación, cambio de contraseña) con AuthBlock y estados accesibles.",
    goal: "Construir el flujo de acceso de {pageName}: login, registro, recuperación de contraseña, verificación y cambio de contraseña, con estados accesibles.",
    whenToUse: [
      "Necesitas pantallas de autenticación con formularios accesibles y estados de error.",
      "Quieres integrar OAuth solo si tu backend lo soporta.",
    ],
    install: [
      "npx shadcn@latest add @acme/theme-base",
      "npx shadcn@latest add @acme/auth @acme/button @acme/form-field @acme/input @acme/input-group @acme/alert @acme/checkbox",
    ],
    reads: [
      "/llms.txt",
      "/agent/agent-rules.md",
      "/docs/blocks/auth/docs",
      "/docs/components/input-group",
      "/r/contracts.json",
    ],
    blocks: ["auth"],
    components: ["button", "form-field", "input", "input-group", "alert", "checkbox"],
    sections: [
      "Usa AuthBlock en los modos login/register/recovery/reset-password/verification/change-password; conecta onSubmit a mi API real.",
      "Propaga errors/formError de mi backend e isPending; no simules éxito ni sesión. providers solo si mi backend soporta OAuth (label + icon + onClick).",
      "Incluye enlaces/recovery/remember-me solo si existen handlers reales; terms y legal con mi contenido legal aprobado.",
      "Si mi app ya tiene router, respeta su navegación; no asumas Next.js.",
    ],
    rules: [
      "Tokens semánticos y superficies ACME; estados pending > error > success.",
      "Copy por defecto en español; si necesito EN/otro idioma, usa copy/messages y el language switcher de mi app.",
      "No edites AuthBlock upstream (R34); personaliza por props/slots/wrappers.",
    ],
    acceptance: [
      "`typecheck` y `build` pasan; cada modo tiene título, descripción y submit accesibles.",
      "Errores anunciados con role=alert; foco visible; contraseñas con toggle accesible.",
      "Sin credenciales/éxito hardcodeados; axe sin violaciones en claro y oscuro; teclado completo.",
    ],
    pitfalls: [
      "No simules login/sesión ni redirects sin backend.",
      "No muestres proveedores OAuth sin onClick real.",
      "No dejes términos legales de ejemplo en producción.",
    ],
    promptTemplate: `# Objetivo
Construye el flujo de acceso de {pageName}: login, registro, recuperación de contraseña, verificación y cambio de contraseña, con estados accesibles.

# Contexto del consumidor
{notes}

# Antes de empezar
Lee {registryUrl}/llms.txt, {registryUrl}/agent/agent-rules.md y /docs/blocks/auth/docs. Revisa los contratos de auth, form-field, input, input-group, button, alert y checkbox en {registryUrl}/r/contracts.json.

# Instalación
- npx shadcn@latest add @acme/theme-base
- npx shadcn@latest add @acme/auth @acme/button @acme/form-field @acme/input @acme/input-group @acme/alert @acme/checkbox
Si el namespace @acme no está configurado, usa {registryUrl}/r/<name>.json.

# Especificación
- Usa AuthBlock en los modos login/register/recovery/reset-password/verification/change-password; conecta onSubmit a mi API real.
- Propaga errors/formError de mi backend e isPending; no simules éxito ni sesión. providers solo si mi backend soporta OAuth (label + icon + onClick).
- Incluye enlaces/recovery/remember-me solo si existen handlers reales; terms y legal con mi contenido legal aprobado.
- Si mi app ya tiene router, respeta su navegación; no asumas Next.js.

# Reglas
- Tokens semánticos y superficies ACME; estados pending > error > success.
- Copy por defecto en español; si necesito EN/otro idioma, usa copy/messages y el language switcher de mi app.
- No edites AuthBlock upstream (R34); personaliza por props/slots/wrappers.

# Aceptación
- typecheck y build pasan; cada modo tiene título, descripción y submit accesibles.
- Errores anunciados con role=alert; foco visible; contraseñas con toggle accesible.
- Sin credenciales/éxito hardcodeados; axe sin violaciones en claro y oscuro; teclado completo.`,
  },
  {
    id: "public-pages",
    title: "Páginas públicas legales/contacto/baja",
    summary: "Páginas públicas simples: TOS, About, Privacy, Contact y Unsubscribe con layout compartido y estados consumer-owned.",
    goal: "Construir las páginas públicas de {pageName} (legales, about, contacto y baja) con ACME-UI.",
    whenToUse: [
      "Necesitas páginas legales o informativas con layout compartido.",
      "Necesitas contacto y baja de correos con estados controlados por tu backend.",
    ],
    install: [
      "npx shadcn@latest add @acme/theme-base",
      "npx shadcn@latest add @acme/public-pages @acme/button @acme/form-field @acme/input @acme/textarea",
    ],
    reads: [
      "/llms.txt",
      "/agent/agent-rules.md",
      "/docs/blocks/public-pages/docs",
      "/docs/guides/i18n",
      "/r/contracts.json",
    ],
    blocks: ["public-pages"],
    components: ["button", "form-field", "input", "textarea"],
    sections: [
      "PublicPageLayout/PublicDocumentPage para TOS, About y Privacy con secciones y contenido legal aprobado por mí; navLabel y prefijos de meta configurables.",
      "PublicContactPage con onSubmit real a mi backend, estados pending/error/success y sin simular envío.",
      "PublicUnsubscribePage con estados idle/loading/valid/invalid/expired/success/error controlados por mi backend; sin revelar si un email existe.",
      "Si necesito EN/otro idioma, pasa copy/messages y el language switcher de mi app (ver /docs/guides/i18n).",
    ],
    rules: [
      "Tokens semánticos y superficies ACME; un solo h1 por página; formularios con FormField.",
      "El consumidor posee contenido legal, entidad, contacto y acciones; no inventes textos legales.",
      "Router-neutral: usa linkComponent/href de mi router; no asumas Next.js.",
      "No edites el bloque upstream (R34); personaliza por props/messages/wrappers.",
    ],
    acceptance: [
      "`typecheck` y `build` pasan; TOS/About/Privacy renderizan con navegación real.",
      "Contact no simula envío y muestra error/success del consumidor.",
      "Unsubscribe maneja todos los estados sin éxito/email falso.",
      "axe sin violaciones en claro y oscuro; foco visible y teclado completo.",
    ],
    pitfalls: [
      "No inventes texto legal ni marca por defecto.",
      "No simules éxito de contacto/baja.",
      "No enlaces páginas inexistentes en la navegación pública.",
    ],
    promptTemplate: `# Objetivo
Construye las páginas públicas de {pageName} (legales, about, contacto y baja) con ACME-UI.

# Contexto del consumidor
{notes}

# Antes de empezar
Lee {registryUrl}/llms.txt, {registryUrl}/agent/agent-rules.md, /docs/blocks/public-pages/docs y /docs/guides/i18n. Consulta los contratos en {registryUrl}/r/contracts.json.

# Instalación
- npx shadcn@latest add @acme/theme-base
- npx shadcn@latest add @acme/public-pages @acme/button @acme/form-field @acme/input @acme/textarea
Si el namespace @acme no está configurado, usa {registryUrl}/r/<name>.json.

# Especificación
- PublicPageLayout/PublicDocumentPage para TOS, About y Privacy con secciones y contenido legal aprobado por mí; navLabel y prefijos de meta configurables.
- PublicContactPage con onSubmit real a mi backend, estados pending/error/success y sin simular envío.
- PublicUnsubscribePage con estados idle/loading/valid/invalid/expired/success/error controlados por mi backend; sin revelar si un email existe.
- Si necesito EN/otro idioma, pasa copy/messages y el language switcher de mi app (ver /docs/guides/i18n).

# Reglas
- Tokens semánticos y superficies ACME; un solo h1 por página; formularios con FormField.
- El consumidor posee contenido legal, entidad, contacto y acciones; no inventes textos legales.
- Router-neutral: usa linkComponent/href de mi router; no asumas Next.js.
- No edites el bloque upstream (R34); personaliza por props/messages/wrappers.

# Aceptación
- typecheck y build pasan; TOS/About/Privacy renderizan con navegación real.
- Contact no simula envío y muestra error/success del consumidor.
- Unsubscribe maneja todos los estados sin éxito/email falso.
- axe sin violaciones en claro y oscuro; foco visible y teclado completo.`,
  },
];

export function getAgentScenario(id: string): AgentScenario | undefined {
  return AGENT_SCENARIOS.find((scenario) => scenario.id === id);
}

export function renderAgentPrompt(
  scenario: AgentScenario,
  options: { pageName?: string; notes?: string; registryUrl: string }
): string {
  const pageName = options.pageName?.trim() || "[NOMBRE DE LA PÁGINA]";
  const registryUrl = options.registryUrl.replace(/\/+$/, "");
  const notes = options.notes?.trim();
  const body = scenario.promptTemplate
    .replaceAll("{pageName}", pageName)
    .replaceAll("{registryUrl}", registryUrl)
    .replaceAll("{notes}", notes || "Sin notas adicionales.");
  return `# Escenario\n${scenario.title}\n\n${body}`;
}
