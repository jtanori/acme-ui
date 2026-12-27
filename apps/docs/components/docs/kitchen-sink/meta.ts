import { KITCHEN_SINK_SECTIONS, type KitchenSinkSectionMeta } from "@/lib/docs-sections";

/**
 * Cada vista pide su sección por índice al catálogo de `docs-sections`: así el
 * número, el id y el tag del TOC viven en un solo sitio y una vista nueva no
 * puede desincronizarlos.
 */
export function meta(
  view: keyof typeof KITCHEN_SINK_SECTIONS,
  index: number,
): KitchenSinkSectionMeta {
  const section = KITCHEN_SINK_SECTIONS[view]?.[index];
  if (!section) throw new Error(`Missing kitchen sink section ${view}[${index}]`);
  return section;
}
