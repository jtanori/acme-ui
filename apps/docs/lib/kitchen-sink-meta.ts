import catalogData from "@/lib/generated/catalog.json";
import siteData from "@/lib/generated/site.json";
import { KITCHEN_SINK_SECTIONS } from "./docs-sections";

interface CatalogSection {
  id: string;
  count: number;
}

const catalog = catalogData as { sections: CatalogSection[] };

function sectionCount(id: string): number {
  return catalog.sections.find((section) => section.id === id)?.count ?? 0;
}

export interface KitchenSinkMeta {
  eyebrow: string;
  countLabel: string;
  version: string;
}

export const KITCHEN_SINK_META: Record<string, KitchenSinkMeta> = {
  foundations: {
    eyebrow: "ACME-UI / Kitchen sink: Foundations",
    countLabel: `${KITCHEN_SINK_SECTIONS.foundations?.length ?? 0} bloques`,
    version: `v${siteData.version}`,
  },
  "forms-actions": {
    eyebrow: "ACME-UI / Kitchen sink: Forms & Actions",
    countLabel: `${sectionCount("forms-actions")} componentes`,
    version: `v${siteData.version}`,
  },
  overlays: {
    eyebrow: "ACME-UI / Kitchen sink: Overlays & Feedback",
    countLabel: `${sectionCount("overlays-feedback")} componentes`,
    version: `v${siteData.version}`,
  },
  "data-navigation": {
    eyebrow: "ACME-UI / Kitchen sink: Data & Navigation",
    countLabel: `${sectionCount("data-navigation")} componentes`,
    version: `v${siteData.version}`,
  },
};
