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
  | "sonner";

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
      "Sidebar no tiene variantes visuales; SidebarProvider controla expanded/collapsed y SidebarMenuButton aplica data-active.",
    statesInfo:
      "Sidebar no tiene estados visuales adicionales; expanded/collapsed y active se demuestran en la vista previa.",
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
