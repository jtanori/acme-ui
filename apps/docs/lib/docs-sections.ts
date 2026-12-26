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
    section("Tabla de tokens semánticos"),
    section("Explora las 3 capas"),
    section("Verificador de contraste (R5)"),
    section("Jerarquía z-index (R15)", "jerarquia-z-index-r15-widget"),
    section("Radio y motion (interactivo)", "radio-y-motion-interactivo"),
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

export const COMPONENT_DETAIL_SECTIONS = [
  { id: "descripcion", title: "Descripción" },
  { id: "vista-previa", title: "Vista previa" },
  { id: "instalacion", title: "Instalación" },
  { id: "sandbox", title: "Sandbox" },
  { id: "variantes-y-tamanos", title: "Variantes y tamaños" },
  { id: "estados", title: "Estados" },
  { id: "api-props", title: "API Props" },
  { id: "anatomia-y-slots", title: "Anatomía y slots" },
  { id: "a11y", title: "A11y" },
] as const;

export function getComponentDetailHeadings(): DocHeading[] {
  return COMPONENT_DETAIL_SECTIONS.map((section) => ({
    id: section.id,
    text: section.title,
    depth: 2 as const,
  }));
}
