export type ComponentName =
  | "spinner"
  | "button"
  | "input"
  | "textarea"
  | "label"
  | "badge"
  | "avatar"
  | "skeleton"
  | "separator"
  | "checkbox"
  | "switch"
  | "kbd"
  | "input-group"
  | "form-field"
  | "select"
  | "breadcrumb"
  | "card"
  | "popover"
  | "tooltip"
  | "dialog"
  | "alert-dialog"
  | "dropdown-menu"
  | "sheet"
  | "empty"
  | "error-state"
  | "data-state"
  | "table"
  | "tabs"
  | "page"
  | "sidebar"
  | "sonner"
  | "accordion"
  | "collapsible"
  | "pagination"
  | "radio-group"
  | "navigation-menu"
  | "command"
  | "form"
  | "toggle"
  | "toggle-group"
  | "slider"
  | "progress"
  | "alert"
  | "scroll-area";

export interface ComponentApplicability {
  hasVariants: boolean;
  hasSizes: boolean;
  hasStates: boolean;
  variantsMatrix: boolean;
  statesMatrix: boolean;
  variantsAndSizesInfo?: string;
  statesInfo?: string;
}

const noVariantsOrSizes = (title: string) =>
  `${title} no tiene variantes ni tamaños predefinidos; personaliza con className.`;

export const COMPONENT_APPLICABILITY: Record<ComponentName, ComponentApplicability> = {
  spinner: {
    hasVariants: false,
    hasSizes: false,
    hasStates: false,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo:
      "Spinner no tiene variantes ni tamaños predefinidos; ajusta el tamaño con className (p. ej. size-6).",
    statesInfo:
      "Spinner no tiene estados visuales adicionales; es un indicador de carga continuo.",
  },
  button: {
    hasVariants: true,
    hasSizes: true,
    hasStates: true,
    variantsMatrix: true,
    statesMatrix: true,
  },
  input: {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: true,
    variantsAndSizesInfo: noVariantsOrSizes("Input"),
  },
  textarea: {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: true,
    variantsAndSizesInfo: noVariantsOrSizes("Textarea"),
  },
  label: {
    hasVariants: false,
    hasSizes: false,
    hasStates: false,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo: noVariantsOrSizes("Label"),
    statesInfo:
      "Label no tiene estados propios; hereda peer-disabled del control asociado.",
  },
  badge: {
    hasVariants: true,
    hasSizes: false,
    hasStates: false,
    variantsMatrix: true,
    statesMatrix: false,
    statesInfo:
      "Badge no tiene estados interactivos; sus variantes semánticas cubren los estados visuales.",
  },
  avatar: {
    hasVariants: false,
    hasSizes: false,
    hasStates: false,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo:
      "Avatar no tiene variantes ni tamaños predefinidos; ajusta el tamaño con className.",
    statesInfo:
      "Avatar no tiene estados adicionales; muestra la imagen o el fallback automáticamente.",
  },
  skeleton: {
    hasVariants: false,
    hasSizes: false,
    hasStates: false,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo:
      "Skeleton no tiene variantes ni tamaños predefinidos; ajusta las dimensiones con className.",
    statesInfo:
      "Skeleton es un placeholder no interactivo; anuncia la carga en el contenedor padre.",
  },
  separator: {
    hasVariants: false,
    hasSizes: false,
    hasStates: false,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo:
      'Separator no tiene variantes ni tamaños predefinidos; usa la prop orientation="horizontal" | "vertical".',
    statesInfo: "Separator no tiene estados visuales.",
  },
  checkbox: {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: true,
    variantsAndSizesInfo: noVariantsOrSizes("Checkbox"),
  },
  switch: {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: true,
    variantsAndSizesInfo: noVariantsOrSizes("Switch"),
  },
  kbd: {
    hasVariants: true,
    hasSizes: false,
    hasStates: false,
    variantsMatrix: true,
    statesMatrix: false,
    statesInfo:
      "Kbd no tiene estados interactivos; usa la variante inverted sobre fondos oscuros.",
  },
  "form-field": {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: true,
    variantsAndSizesInfo:
      "FormField no tiene variantes ni tamaños predefinidos; compone Label + control + mensaje.",
  },
  "input-group": {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: true,
    variantsAndSizesInfo:
      "InputGroup no tiene variantes ni tamaños predefinidos; compón addons leading/trailing alrededor de InputGroupInput.",
  },
  select: {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: true,
    variantsAndSizesInfo: noVariantsOrSizes("Select"),
  },
  breadcrumb: {
    hasVariants: false,
    hasSizes: false,
    hasStates: false,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo:
      "Breadcrumb no tiene variantes ni tamaños predefinidos; se compone con sus subcomponentes.",
    statesInfo:
      "Breadcrumb no tiene estados visuales propios; la página actual usa aria-current y el colapso usa BreadcrumbEllipsis.",
  },
  card: {
    hasVariants: true,
    hasSizes: false,
    hasStates: false,
    variantsMatrix: true,
    statesMatrix: false,
    statesInfo:
      "Card no tiene estados interactivos propios; la variante interactive aplica hover/focus.",
  },
  popover: {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo: noVariantsOrSizes("Popover"),
    statesInfo:
      "Popover no tiene estados visuales adicionales; apertura/cierre usan data-state y se muestran en la vista previa.",
  },
  tooltip: {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo: noVariantsOrSizes("Tooltip"),
    statesInfo:
      "Tooltip no tiene estados visuales adicionales; apertura/cierre usan data-state y se muestran en la vista previa.",
  },
  dialog: {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo: noVariantsOrSizes("Dialog"),
    statesInfo:
      "Dialog no tiene variantes/estados visuales adicionales; apertura/cierre usan data-state y se muestran en la vista previa.",
  },
  "alert-dialog": {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo: noVariantsOrSizes("AlertDialog"),
    statesInfo:
      "AlertDialog no tiene variantes/estados visuales adicionales; su foco seguro y cierre se muestran en la vista previa.",
  },
  "dropdown-menu": {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo: noVariantsOrSizes("DropdownMenu"),
    statesInfo:
      "DropdownMenu no tiene variantes visuales; los estados disabled/checked/inset se aplican por item.",
  },
  sheet: {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo:
      'Sheet no tiene variantes de estilo; expone side="top" | "bottom" | "left" | "right" en SheetContent.',
    statesInfo:
      "Sheet no tiene estados visuales adicionales; apertura/cierre usan data-state y se muestran en la vista previa.",
  },
  empty: {
    hasVariants: true,
    hasSizes: false,
    hasStates: false,
    variantsMatrix: true,
    statesMatrix: false,
    statesInfo:
      "Empty no tiene estados interactivos; las variantes default/compact cubren la presentación.",
  },
  "error-state": {
    hasVariants: true,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: true,
    statesMatrix: true,
  },
  "data-state": {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: true,
    variantsAndSizesInfo:
      "DataState no tiene variantes ni tamaños predefinidos; orquesta los estados pending > error > empty > success.",
  },
  table: {
    hasVariants: false,
    hasSizes: false,
    hasStates: false,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo: noVariantsOrSizes("Table"),
    statesInfo:
      'Table no tiene variantes/estados propios; las filas usan data-state="selected" y el estado vacío se compone con DataState/Empty.',
  },
  "navigation-menu": {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: false,
    statesInfo:
      "Cerrado, abierto (con el viewport reposicionado) y en móvil apilado con `viewport={false}`. El trigger anuncia `aria-expanded` y el contenido se monta bajo demanda.",
  },
  command: {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: false,
    statesInfo:
      "Lista completa, filtrada, sin resultados (`CommandEmpty`) e ítem activo por `aria-activedescendant`. Dentro de `CommandDialog` hereda los estados del diálogo.",
  },
  form: {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: true,
    statesInfo:
      "Válido, con error del resolver (`role=\"alert\"` + `aria-invalid`), con descripción persistente y deshabilitado durante el envío (`isSubmitting`).",
  },

  toggle: {
    hasVariants: true,
    hasSizes: true,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo:
      "Variantes `default` y `outline`; tamaños `sm`, `default`, `lg` e `icon`. La escala completa vive en `toggleVariants`, que es contrato (R12).",
    statesInfo: "Apagado y encendido por `data-state` (`aria-pressed`); deshabilitado con `opacity-50`.",
  },
  "toggle-group": {
    hasVariants: true,
    hasSizes: true,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo:
      "El grupo propaga `variant`/`size` a sus ítems: no se declaran escalas paralelas.",
    statesInfo:
      "`type=\"single\"` (uno activo, roving tabindex) o `type=\"multiple\"` (varios `aria-pressed`); ítem deshabilitado individual.",
  },
  slider: {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: false,
    statesInfo:
      "Un thumb o varios (`value` con dos números), deshabilitado y foco por teclado (flechas, `Home`/`End`).",
  },
  progress: {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: false,
    statesInfo:
      "Determinado (`value`) o indeterminado (sin `value`); `indicatorClassName` permite cambiar el color sin duplicar geometría.",
  },
  alert: {
    hasVariants: true,
    hasSizes: false,
    hasStates: false,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo:
      "Cinco variantes: `default`, `info`, `success`, `warning` y `destructive`. No hay tamaños: el aviso se compone con título + descripción.",
    statesInfo: "No tiene estados interactivos; el rol cambia según la severidad (`alert` vs `status`).",
  },
  "scroll-area": {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: false,
    statesInfo:
      "Barra vertical u horizontal, visible al hacer scroll (`type`), viewport con foco visible para teclado.",
  },

  accordion: {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: false,
    statesInfo:
      "Cerrado, abierto, deshabilitado y apertura múltiple (`type=\"multiple\"`). El estado vive en `data-state` y el chevron rota con `group-data-[state=open]`.",
  },
  collapsible: {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: false,
    statesInfo:
      "Cerrado y abierto, controlado o no controlado. El trigger no impone decoración: el consumidor decide el affordance y el contenido cerrado sale del árbol de accesibilidad.",
  },
  pagination: {
    hasVariants: false,
    hasSizes: true,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo:
      "Los enlaces reutilizan `buttonVariants`: `size` acepta `default`, `sm`, `lg` e `icon`. La página activa cambia a `variant=\"outline\"` vía `isActive`, no define un estilo paralelo.",
    statesInfo:
      "Página activa (`aria-current=\"page\"`), anterior/siguiente deshabilitados vía `aria-disabled`/falta de `href` en el consumidor, y elipsis decorativa cuando hay muchas páginas.",
  },
  "radio-group": {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: false,
    statesInfo:
      "Sin marcar, marcado, deshabilitado y `aria-invalid`, con el mismo par de tokens que `checkbox`.",
  },

  tabs: {
    hasVariants: true,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: true,
    statesMatrix: false,
    statesInfo:
      "Tabs no tiene estados visuales adicionales; active/inactive se gestionan con data-state.",
  },
  page: {
    hasVariants: false,
    hasSizes: false,
    hasStates: false,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo:
      "Page Primitives no tiene variantes ni tamaños predefinidos; compone contenedor, cabecera y acciones.",
    statesInfo: "Page Primitives no tiene estados propios.",
  },
  sidebar: {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo:
      "Sidebar no tiene variantes visuales; SidebarProvider controla expanded/collapsed y SidebarMenuButton/SubButton aplican data-active y tamaños sm/md en subitems.",
    statesInfo:
      "Estados: expanded/collapsed del riel y active de items; un submenú se expande inline y, con el riel colapsado, se abre como flyout (Popover) en desktop/tablet y como disclosure inline en el drawer móvil.",
  },
  sonner: {
    hasVariants: false,
    hasSizes: false,
    hasStates: true,
    variantsMatrix: false,
    statesMatrix: false,
    variantsAndSizesInfo:
      "Toaster no tiene variantes visuales; los tipos de toast se lanzan con toast.success/error/warning/info/loading.",
    statesInfo:
      "Toaster no tiene estados propios; los tipos de toast se muestran en la vista previa.",
  },
};

export function getComponentApplicability(name: string): ComponentApplicability | undefined {
  return COMPONENT_APPLICABILITY[name as ComponentName];
}
