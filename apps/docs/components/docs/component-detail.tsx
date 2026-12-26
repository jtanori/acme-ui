"use client";

import * as React from "react";
import catalogData from "@/lib/generated/catalog.json";
import { ComponentDemo } from "@/components/demos";
import { ComponentSandbox } from "@/components/sandbox/component-sandbox";
import { getComponentApplicability, type ComponentName } from "@/lib/component-applicability";
import { COMPONENT_DETAILED_DESCRIPTIONS } from "@/lib/component-descriptions";
import { COMPONENT_DETAIL_SECTIONS } from "@/lib/docs-sections";
import { A11yNotes } from "./a11y-notes";
import { ComponentPreview } from "./component-preview";
import { ComponentSectionInfo } from "./component-section-info";
import { ContractTable } from "./contract-table";
import { DataSlotTable } from "./data-slot-table";
import { InstallCommand } from "./install-command";
import { SectionHeading } from "./section-heading";
import { StateMatrix } from "./state-matrix";
import { VariantMatrix } from "./variant-matrix";

interface CatalogItem {
  name: string;
  title: string;
  description?: string;
}

interface CatalogSection {
  group: string;
  items: CatalogItem[];
}

const catalog = catalogData as { sections: CatalogSection[] };
const componentItems = catalog.sections
  .filter((section) => section.group === "components")
  .flatMap((section) => section.items);

function sectionTitle(id: string): string {
  return COMPONENT_DETAIL_SECTIONS.find((section) => section.id === id)?.title ?? id;
}

export function ComponentDetail({ name }: { name: string }) {
  const item = componentItems.find((candidate) => candidate.name === name);
  const description = item?.description ?? "";
  const detailed =
    COMPONENT_DETAILED_DESCRIPTIONS[name as ComponentName] ?? "";
  const applicability = getComponentApplicability(name);

  return (
    <section className="mt-8 grid gap-10">
      <div>
        <SectionHeading id="descripcion" title={sectionTitle("descripcion")} />
        <div className="grid gap-3 text-sm leading-relaxed text-muted-foreground">
          <p className="text-base text-foreground">{detailed || description}</p>
        </div>
      </div>

      <div>
        <SectionHeading id="vista-previa" title={sectionTitle("vista-previa")} />
        <ComponentPreview name={name}>
          <ComponentDemo name={name} />
        </ComponentPreview>
      </div>

      <div>
        <SectionHeading id="instalacion" title={sectionTitle("instalacion")} />
        <InstallCommand item={name} />
      </div>

      <div>
        <SectionHeading id="sandbox" title={sectionTitle("sandbox")} />
        <ComponentSandbox component={name} />
      </div>

      <div>
        <SectionHeading id="variantes-y-tamanos" title={sectionTitle("variantes-y-tamanos")} />
        {applicability?.variantsMatrix ? (
          <VariantMatrix component={name} />
        ) : (
          <ComponentSectionInfo
            message={
              applicability?.variantsAndSizesInfo ??
              `${name} no tiene variantes ni tamaños predefinidos; personaliza con className.`
            }
          />
        )}
      </div>

      <div>
        <SectionHeading id="estados" title={sectionTitle("estados")} />
        {applicability?.statesMatrix ? (
          <StateMatrix component={name} />
        ) : (
          <ComponentSectionInfo
            message={
              applicability?.statesInfo ??
              `${name} no tiene estados visuales adicionales.`
            }
          />
        )}
      </div>

      <div>
        <SectionHeading id="api-props" title={sectionTitle("api-props")} />
        <ContractTable component={name} />
      </div>

      <div>
        <SectionHeading id="anatomia-y-slots" title={sectionTitle("anatomia-y-slots")} />
        <DataSlotTable component={name} />
      </div>

      <div>
        <SectionHeading id="a11y" title={sectionTitle("a11y")} />
        <A11yNotes name={name} />
      </div>
    </section>
  );
}
