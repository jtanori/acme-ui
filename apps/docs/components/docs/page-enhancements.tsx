"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { TokenGrid, TokenTable, TokenRadiiAndMotion } from "./token-table";
import { ContrastChecker } from "./contrast-checker";
import { ZIndexStack } from "./z-index-stack";
import { SurfaceVisualizer } from "./surface-visualizer";
import { RuleCatalog } from "./rule-catalog";
import { ComponentCatalog } from "./component-catalog";
import { BlockCatalog } from "./block-catalog";
import { ComponentDetail } from "./component-detail";
import { SectionHeading } from "./section-heading";
import { ENHANCEMENT_SECTIONS, type EnhancementSection } from "@/lib/docs-sections";
import type { ContractInfo } from "@/lib/contracts";
// Las cuatro vistas de kitchen-sink van por demanda: importadas a mano, sus
// imports (toggle, slider, alert, progress, scroll-area…) los pagaban las 79
// rutas de docs; así solo los paga la ruta que los renderiza.
const FoundationsKitchenSink = dynamic(
  () => import("./kitchen-sink/foundations-view").then((mod) => mod.FoundationsKitchenSink),
  { loading: () => <KitchenSinkFallback /> },
);
const FormsActionsKitchenSink = dynamic(
  () => import("./kitchen-sink/forms-actions-view").then((mod) => mod.FormsActionsKitchenSink),
  { loading: () => <KitchenSinkFallback /> },
);
const OverlaysKitchenSink = dynamic(
  () => import("./kitchen-sink/overlays-view").then((mod) => mod.OverlaysKitchenSink),
  { loading: () => <KitchenSinkFallback /> },
);
const DataNavigationKitchenSink = dynamic(
  () => import("./kitchen-sink/data-navigation-view").then((mod) => mod.DataNavigationKitchenSink),
  { loading: () => <KitchenSinkFallback /> },
);
const DataTableDemo = dynamic(
  () => import("./data-table-demo").then((mod) => mod.DataTableDemo),
  { loading: () => <KitchenSinkFallback /> },
);
const I18nMessagesDemo = dynamic(
  () => import("./i18n-messages-demo").then((mod) => mod.I18nMessagesDemo),
  { loading: () => <KitchenSinkFallback /> },
);
const I18nBlockMessagesDemo = dynamic(
  () => import("./i18n-block-messages-demo").then((mod) => mod.I18nBlockMessagesDemo),
  { loading: () => <KitchenSinkFallback /> },
);

function KitchenSinkFallback() {
  return (
    <div className="mt-8 grid gap-4" aria-hidden="true">
      <div className="h-40 w-full animate-pulse rounded-xl bg-muted" />
      <div className="h-40 w-full animate-pulse rounded-xl bg-muted" />
    </div>
  );
}

function headingProps(sections: readonly EnhancementSection[] | undefined, index: number) {
  const section = sections?.[index];
  return section ?? { id: `section-${index}`, title: "Sección" };
}

export function PageEnhancements({
  slug,
  contract,
}: {
  slug: string;
  contract?: ContractInfo | null;
}) {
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
          <TokenRadiiAndMotion />
        </div>
        <div>
          <SectionHeading {...headingProps(sections, 4)} />
          <ZIndexStack />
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

  if (slug === "guides/data-table") {
    return (
      <section className="mt-8">
        <SectionHeading id="demo" title="Demo funcional" />
        <DataTableDemo />
      </section>
    );
  }

  if (slug === "guides/i18n") {
    return (
      <section className="mt-8 grid gap-8">
        <div>
          <SectionHeading id="demo-messages" title="Demo de copy/messages" />
          <I18nMessagesDemo />
        </div>
        <div>
          <SectionHeading id="demo-blocks" title="Demo de copy/messages en bloques" />
          <I18nBlockMessagesDemo />
        </div>
      </section>
    );
  }

  if (slug.startsWith("components/")) {
    const name = slug.split("/")[1];
    if (!name) return null;
    return <ComponentDetail name={name} contract={contract} />;
  }

  return null;
}
