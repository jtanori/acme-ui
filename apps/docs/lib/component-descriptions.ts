import type { ComponentName } from "./component-applicability";

export const COMPONENT_DETAILED_DESCRIPTIONS: Record<ComponentName, string> = {
  spinner:
    "Se usa para comunicar trabajo en curso sin bloquear la interfaz: desde cargas de página completa hasta indicadores inline o superpuestos. Al vivir dentro de botones o contenedores con aria-busy, el estado de carga se anuncia desde el padre y el spinner se marca como decorativo.",
  button:
    "Es la acción principal del sistema: combina seis variantes semánticas, cuatro tamaños y estados de carga/deshabilitado, con soporte asChild para renderizar enlaces o componentes propios. Úsalo para acciones claras y jerárquicas, reservando destructive para operaciones irreversibles y ghost/link para acciones secundarias.",
  input:
    "Campo de texto de una línea pensado para formularios densos y accesibles. Soporta validación declarativa con aria-invalid, estado deshabilitado y tipos nativos (email, password, file, etc.) manteniendo una altura alineada con Button.",
  textarea:
    "Campo multilínea para mensajes, descripciones y contenido extenso. Comparte los estados de validación y deshabilitado de Input, y puede acompañarse de FormField para mostrar label, hint y error con wiring ARIA automático.",
  label:
    "Etiqueta accesible basada en Radix Label que asocia el texto al control mediante htmlFor. Refleja el estado peer-disabled del control asociado y forma parte de FormField para formularios consistentes.",
  badge:
    "Etiqueta visual no interactiva para comunicar estados, categorías o conteos. Ofrece variantes sólidas y soft con pares token/foreground que garantizan contraste; si necesita ser clicable, envuélvela en un enlace o usa Button.",
  avatar:
    "Representación visual de un usuario o entidad con imagen opcional y fallback de iniciales. Se adapta a distintos tamaños mediante className y mantiene un fallback legible cuando la imagen no carga.",
  skeleton:
    "Placeholder geométrico que replica la estructura del contenido mientras carga (R24). No es interactivo y se marca aria-hidden; el estado pending se anuncia en el contenedor padre con aria-busy o DataState.",
  separator:
    "Divisor semántico horizontal o vertical basado en Radix Separator. Puede ser decorativo o anunciarse como separador accesible según la prop decorative y la orientación elegida.",
  checkbox:
    "Casilla de verificación con estados checked, unchecked e indeterminate, además de soporte aria-invalid y deshabilitado. Es ideal para selección múltiple, filtros y confirmaciones dentro de formularios.",
  switch:
    "Interruptor booleano accesible para activar o desactivar ajustes con efecto inmediato. Comunica su estado con el patrón switch de ARIA y se integra con Label o filas de configuración.",
  kbd:
    "Indicador tipográfico de atajos de teclado, con variante default e inverted para adaptarse a fondos claros u oscuros. Se combina con KbdGroup para representar secuencias como ⌘K o Ctrl+B.",
  "form-field":
    "Molécula que compone Label, control y mensajes de hint/error con ids y aria-describedby generados automáticamente. Al recibir error, marca el control con aria-invalid y anuncia el mensaje; también soporta campos required.",
  "input-group":
    "Campo compuesto que agrupa InputGroupInput con addons leading/trailing para iconos, Kbd o botones de acción, manteniendo el halo de foco del campo. Úsalo para búsqueda con atajo visible y contraseñas con toggle de visibilidad accesible (aria-pressed, target ≥44px); se integra con FormField propagando id y atributos ARIA al input.",
  select:
    "Selector desplegable accesible basado en Radix Select, con superficie Nivel 2, navegación por teclado y estados de validación/deshabilitado. Úsalo cuando las opciones son conocidas y conviene mantener un control compacto.",
  breadcrumb:
    "Ruta de navegación jerárquica con soporte para enlaces, página actual (aria-current) y colapso mediante BreadcrumbEllipsis. Ayuda a orientar al usuario en vistas profundas sin ocupar espacio permanente.",
  card:
    "Superficie Nivel 1 para agrupar contenido relacionado con cabecera, descripción, acciones y footer. La variante interactive añade affordance de clic con hover/focus; el slot CardAction permite acciones alineadas en la cabecera.",
  popover:
    "Superficie flotante Nivel 2 para contenido contextual, filtros o formularios breves. Se abre desde un trigger accesible, atrapa el foco y usa data-state para animar apertura/cierre; su contenido puede incluir controles interactivos.",
  tooltip:
    "Superficie flotante invertida en z-tooltip (80) para describir controles o atajos al hacer hover/enfocar. Debe complementar, no sustituir, una etiqueta accesible; aparece con retardo y se cierra con Esc.",
  dialog:
    "Modal Nivel 3 con overlay y foco atrapado para formularios o confirmaciones no destructivas. Requiere DialogTitle (visible o sr-only) por accesibilidad; el cierre se ofrece con botón, Esc o clic en overlay según configuración.",
  "alert-dialog":
    "Diálogo de confirmación crítica (role=alertdialog) con foco inicial seguro en la acción cancelar. Úsalo para acciones destructivas o irreversibles y evita cerrarlo accidentalmente al hacer clic fuera.",
  "dropdown-menu":
    "Menú contextual Nivel 2 con items, etiquetas, separadores, checkboxes, radios, submenús y variante destructive. Se controla por teclado y portaliza su contenido; los estados disabled/checked se aplican por item.",
  sheet:
    "Panel lateral o inferior Nivel 3 para filtros, detalles y formularios secundarios, especialmente en móvil. Expone side top/bottom/left/right, overlay con scrim y foco atrapado con cierre por Esc.",
  empty:
    "Familia componible para estados sin contenido (EmptyTitle, EmptyDescription, EmptyMedia, EmptyContent). Ofrece variantes default centrada y compact horizontal, y sirve de base para ErrorState.",
  "error-state":
    "Estado de error compuesto sobre Empty con role=alert y retry obligatorio cuando existe onRetry (R22). Soporta variante default/compact, código de diagnóstico y estado retrying con botón en loading.",
  "data-state":
    "Orquestador de la máquina de estados pending > error > empty > success (R19). Recibe status, data y callbacks/render props para mostrar skeleton, error con retry, empty o contenido sin duplicar lógica en cada vista.",
  table:
    "Tabla Nivel 1 preparada para las cuatro recetas de estado en tbody, con header, footer, caption y filas seleccionables mediante data-state=selected. Se compone con Badge, Checkbox y DataState para tablas de datos completas.",
  tabs:
    "Pestañas accesibles basadas en Radix Tabs con variantes segmented y underline. Gestionan estado activo con data-state y navegación por teclado; ideales para alternar vistas relacionadas sin salir de la página.",
  page:
    "Primitivas de layout para arquetipos de página: PageContainer, PageHeader, PageTitle, PageDescription, PageActions y PageToolbar. Estandarizan espaciado, jerarquía y acciones responsivas en las vistas de aplicación.",
  sidebar:
    "Navegación lateral colapsable a riel de iconos con persistencia en cookie, atajo ⌘B y comportamiento offcanvas en móvil. Escritorio y móvil tienen estados separados: el drawer arranca cerrado y el colapso de escritorio se conserva. Incluye submenús anidados componibles con SidebarMenuCollapsible/SidebarMenuSub*: inline al expandir o en el drawer móvil, y flyout/popover anclado al riel cuando está colapsado. SidebarMenuButton aplica estado activo y tooltips en modo colapsado.",
  sonner:
    "Sistema de notificaciones transitorias tematizado con tokens Nivel 2 y z-toast. Soporta tipos success, error, warning, info y loading con iconos consistentes, closeButton y apilado de toasts.",
  accordion:
    "Agrupa preguntas o secciones largas en una pila que se abre una a la vez, con la altura animada por data-state y headings semánticos para que los lectores de pantalla puedan saltar entre secciones. Úsalo para FAQ, filtros avanzados o ajustes agrupados; si cada panel es independiente y sin relación, prefiere Collapsible.",
  collapsible:
    "Primitivo de divulgación de un solo panel: aporta la semántica (`aria-expanded`, `aria-controls`) y la animación de altura, y deja el trigger en manos del consumidor para que sea un botón, una fila de tabla o un encabezado. Es la pieza con la que se construyen divulgadores a medida sin reimplementar teclado y ARIA.",
  "radio-group":
    "Selección única entre opciones visibles donde el usuario necesita comparar antes de elegir. Radix aporta el patrón completo de teclado (flechas dentro del grupo, Tab fuera) y el rol radiogroup; el punto se marca por aria-checked, no por color, y comparte el vocabulario visual de Checkbox.",
  pagination:
    "Navegación entre páginas de un listado, con la página actual anunciada por aria-current además del estilo y enlaces reales para que la URL siga siendo el estado (R26). Reutiliza buttonVariants en vez de definir su propio padding, y permite nombrar cada navegación para distinguir varias paginaciones en la misma vista.",
  "navigation-menu":
    "Navegación de sitio con submenús: un viewport compartido se reposiciona bajo el trigger activo en vez de abrir un panel por ítem, y Radix aporta el teclado completo (flechas, typeahead, Esc con retorno de foco). Úsalo para la estructura de navegación de un producto; para acciones usa DropdownMenu y para un menú de selección simple, Select.",
  command:
    "Paleta de comandos sobre cmdk: búsqueda con teclado, agrupación y estado vacío anunciado. El primitivo trae el patrón combobox + listbox completo (aria-activedescendant incluido), así que el consumidor solo declara grupos e ítems; dentro de CommandDialog añade el atajo global de la app.",
  form:
    "El binding entre React Hook Form y el sistema visual: reparte ids, marca aria-invalid y anuncia el error sin que el consumidor escriba ARIA ni repita el cableado por campo. No sustituye a form-field — ese es el wrapper presentacional sin librería —, y la validación (zod, yup, la que sea) la elige el consumidor.",
  toggle:
    "Botón que conserva un estado entre pulsaciones (negrita, vista de lista o cuadrícula, silenciar). Radix aporta `aria-pressed` y el estado se estiliza por `data-state`, así que el consumidor no inventa un `Button` con `aria-pressed` a mano. Para acciones sin estado, usa Button.",
  "toggle-group":
    "Conjunto de toggles con un solo dueño de la escala visual: el grupo propaga variante y tamaño. `type=\"single\"` se comporta como grupo de radios (roving tabindex, flechas) y `type=\"multiple\"` como varios botones de estado. Úsalo para alineación, filtros de vista o densidad.",
  slider:
    "Rango continuo con uno o varios thumbs, teclado completo (flechas, Home/End) y valor anunciado por Radix. Sirve para volumen, zoom o rangos de precio; cuando el valor exacto importa, acompáñalo de un Input numérico.",
  progress:
    "Progreso determinado con `role=\"progressbar\"`: la pista mide siempre lo mismo (cero layout shift) y el indicador se anima por transform. Sin `value` es indeterminado — para eso está Spinner, no un progress a cero.",
  alert:
    "Aviso inline que no bloquea: cinco variantes por token, icono decorativo y rol según severidad (`alert` para lo que interrumpe, `status` para lo informativo). El color nunca es la única señal: título y descripción dicen qué pasó y qué hacer.",
  "scroll-area":
    "Contenedor con scroll estilado y viewport enfocable, para listas y tablas largas dentro de una región acotada. La altura la declara el consumidor (sin ella no hay scroll) y el foco visible cumple el requisito de región desplazable alcanzable por teclado.",
};
