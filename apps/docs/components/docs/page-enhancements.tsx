"use client";

import * as React from "react";
import { TokenGrid, TokenTable, TokenRadiiAndMotion } from "./token-table";
import { ContrastChecker } from "./contrast-checker";
import { ZIndexStack } from "./z-index-stack";
import { SurfaceVisualizer } from "./surface-visualizer";
import { RuleCatalog } from "./rule-catalog";
import { ComponentCatalog } from "./component-catalog";
import { BlockCatalog } from "./block-catalog";
import { ComponentDetail } from "./component-detail";
import { ComponentDetailTabs } from "./detail-tabs";
import { SectionHeading } from "./section-heading";
import { ENHANCEMENT_SECTIONS, type EnhancementSection } from "@/lib/docs-sections";
import {
  DataNavigationKitchenSink,
  FormsActionsKitchenSink,
  FoundationsKitchenSink,
  OverlaysKitchenSink,
} from "./kitchen-sink-views";

function headingProps(sections: readonly EnhancementSection[] | undefined, index: number) {
  const section = sections?.[index];
  return section ?? { id: `section-${index}`, title: "Sección" };
}

export function PageEnhancements({ slug }: { slug: string }) {
  if (slug === "tokens") {
    const sections = ENHANCEMENT_SECTIONS.tokens;
    return (
      <section className="mt-8 grid gap-8">
        <div>
          <SectionHeading {...headingProps(sections, 0)} />
          <TokenTable />
        </div>
        <div>
          <SectionHeading {...headingProps(sections, 1)} />
          <TokenGrid />
        </div>
        <div>
          <SectionHeading {...headingProps(sections, 2)} />
          <ContrastChecker />
        </div>
        <div>
          <SectionHeading {...headingProps(sections, 3)} />
          <ZIndexStack />
        </div>
        <div>
          <SectionHeading {...headingProps(sections, 4)} />
          <TokenRadiiAndMotion />
        </div>
      </section>
    );
  }

  if (slug === "surfaces") {
    const sections = ENHANCEMENT_SECTIONS.surfaces;
    return (
      <section className="mt-8 grid gap-8">
        <div>
          <SectionHeading {...headingProps(sections, 0)} />
          <SurfaceVisualizer />
        </div>
        <div>
          <SectionHeading {...headingProps(sections, 1)} />
          <ZIndexStack />
        </div>
      </section>
    );
  }

  if (slug === "components") {
    return <ComponentCatalog />;
  }

  if (slug === "blocks") {
    return <BlockCatalog />;
  }

  if (slug === "rules") {
    return (
      <section className="mt-8">
        <SectionHeading {...headingProps(ENHANCEMENT_SECTIONS.rules, 0)} />
        <RuleCatalog />
      </section>
    );
  }

  if (slug.startsWith("kitchen-sink/")) {
    const view = slug.split("/")[1];
    if (view === "foundations") return <FoundationsKitchenSink />;
    if (view === "forms-actions") return <FormsActionsKitchenSink />;
    if (view === "overlays") return <OverlaysKitchenSink />;
    if (view === "data-navigation") return <DataNavigationKitchenSink />;
    return null;
  }

  if (slug.startsWith("components/")) {
    const name = slug.split("/")[1];
    if (!name) return null;
    return <ComponentDetail name={name} />;
  }

  if (slug.startsWith("blocks/")) {
    const name = slug.split("/")[1];
    if (!name) return null;
    return <ComponentDetailTabs name={name} kind="block" />;
  }

  return null;
}
