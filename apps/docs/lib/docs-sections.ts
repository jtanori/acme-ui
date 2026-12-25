import { slugifyHeading } from "./docs-headings";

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
