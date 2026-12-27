import { slugifyHeading, type DocHeading } from "./docs-headings";

export interface EnhancementSection {
  id: string;
  title: string;
}

function section(title: string, id?: string): EnhancementSection {
  return { id: id ?? slugifyHeading(title), title };
}

export const ENHANCEMENT_SECTIONS: Record<string, readonly EnhancementSection[]> = {
  tokens: [
    section("Tabla semántica interactiva", "tokens-tabla-interactiva"),
    section("Explorador de 3 capas", "tokens-explorador-3-capas"),
    section("Verificador de contraste (R5)", "tokens-verificador-contraste"),
    section("Radio y motion interactivo", "escalas-radio-motion-interactivo"),
    section("Z-index interactivo", "profundidad-z-index-interactivo"),
  ],
  surfaces: [
    section("Visualizador de superficies"),
    section("Jerarquía z-index", "jerarquia-z-index-widget"),
  ],
  rules: [section("Catálogo interactivo")],
};

export function getEnhancementSections(slug: string): readonly EnhancementSection[] {
  return ENHANCEMENT_SECTIONS[slug] ?? [];
}

/**
 * Component pages are a single column of anchored sections — the right-hand TOC
 * is the only navigation. The old "Ejemplos / Sandbox / Instalación / API / A11y"
 * tab bar duplicated both the TOC and the preview, and hid most of the page
 * behind a click, so it is gone: "Vista previa interactiva" *is* the sandbox
 * (controls, preview and generated code in one card).
 */
export const COMPONENT_DETAIL_SECTIONS = [
  { id: "descripcion", title: "Descripción" },
  { id: "vista-previa", title: "Vista previa interactiva" },
  { id: "instalacion", title: "Instalación" },
  { id: "variantes-y-tamanos", title: "Variantes y tamaños" },
  { id: "estados", title: "Estados" },
  { id: "api-props", title: "API Props" },
  { id: "anatomia-y-slots", title: "Anatomía y slots" },
  { id: "a11y", title: "A11y" },
] as const;

/**
 * Block docs keep their contract prose (Estructura, Reglas, Checklist, Instalación)
 * as the body of the page, with the interactive demo first and the contract
 * tables closing it. These are the two anchored sections bolted around that prose.
 */
export const BLOCK_DETAIL_SECTIONS = {
  demo: { id: "demo", title: "Demo interactiva" },
  api: { id: "api-props", title: "API Props" },
  a11y: { id: "a11y", title: "A11y" },
} as const;

export function getComponentDetailHeadings(): DocHeading[] {
  return COMPONENT_DETAIL_SECTIONS.map((section) => ({
    id: section.id,
    text: section.title,
    depth: 2 as const,
  }));
}

/**
 * Block checklist TOC: the demo leads, then the contract prose from the MDX
 * (Instalación, Estructura, Reglas, Checklist), then the contract tables.
 */
export function getBlockDetailHeadings(proseHeadings: DocHeading[]): DocHeading[] {
  return [
    { id: BLOCK_DETAIL_SECTIONS.demo.id, text: BLOCK_DETAIL_SECTIONS.demo.title, depth: 2 },
    ...proseHeadings,
    { id: BLOCK_DETAIL_SECTIONS.api.id, text: BLOCK_DETAIL_SECTIONS.api.title, depth: 2 },
    { id: BLOCK_DETAIL_SECTIONS.a11y.id, text: BLOCK_DETAIL_SECTIONS.a11y.title, depth: 2 },
  ];
}

export interface KitchenSinkSectionMeta {
  id: string;
  number: number;
  title: string;
  tag: string;
}

export const KITCHEN_SINK_SECTIONS: Record<string, readonly KitchenSinkSectionMeta[]> = {
  foundations: [
    { id: "escalas-de-color", number: 1, title: "Escalas de color", tag: "c01-tokens" },
    { id: "tokens-semanticos", number: 2, title: "Tokens semánticos", tag: "c02-semantic" },
    { id: "escala-tipografica", number: 3, title: "Escala tipográfica", tag: "c03-type" },
    { id: "alturas-de-boton", number: 4, title: "Alturas de botón", tag: "c04-button" },
    { id: "spacing-y-radios", number: 5, title: "Spacing y radios", tag: "c05-radius" },
    { id: "superficies-y-z-index", number: 6, title: "Superficies y z-index", tag: "c06-depth" },
  ],
  "forms-actions": [
    { id: "actions-and-feedback", number: 1, title: "Actions and feedback", tag: "c01-actions" },
    { id: "forms-and-validation", number: 2, title: "Forms and validation", tag: "c02-forms" },
    { id: "toggles-y-sliders", number: 3, title: "Toggles y sliders", tag: "c03-toggles" },
  ],
  overlays: [
    { id: "popover", number: 1, title: "Popover", tag: "c01-popover" },
    { id: "tooltip", number: 2, title: "Tooltip", tag: "c02-tooltip" },
    { id: "dialog", number: 3, title: "Dialog", tag: "c03-dialog" },
    { id: "alert-dialog", number: 4, title: "AlertDialog", tag: "c04-alert-dialog" },
    { id: "dropdown-menu", number: 5, title: "DropdownMenu", tag: "c05-dropdown-menu" },
    { id: "sheet", number: 6, title: "Sheet", tag: "c06-sheet" },
    { id: "sonner", number: 7, title: "Sonner", tag: "c07-sonner" },
    { id: "alert-y-progress", number: 8, title: "Alert y progress", tag: "c08-alert-progress" },
  ],
  "data-navigation": [
    { id: "breadcrumb", number: 1, title: "Breadcrumb", tag: "c01-breadcrumb" },
    { id: "card", number: 2, title: "Card", tag: "c02-card" },
    { id: "empty", number: 3, title: "Empty", tag: "c03-empty" },
    { id: "error-state", number: 4, title: "ErrorState", tag: "c04-error-state" },
    { id: "data-state", number: 5, title: "DataState", tag: "c05-data-state" },
    { id: "table", number: 6, title: "Table", tag: "c06-table" },
    { id: "tabs", number: 7, title: "Tabs", tag: "c07-tabs" },
    { id: "page", number: 8, title: "Page", tag: "c08-page" },
    { id: "sidebar", number: 9, title: "Sidebar", tag: "c09-sidebar" },
    { id: "scroll-area", number: 10, title: "ScrollArea", tag: "c10-scroll-area" },
  ],
};

export function getKitchenSinkHeadings(name: string): DocHeading[] {
  return (KITCHEN_SINK_SECTIONS[name] ?? []).map((section) => ({
    id: section.id,
    text: `${section.number}. ${section.title}`,
    depth: 2 as const,
  }));
}
