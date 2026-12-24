"use client";

import * as React from "react";
import { TokenGrid, TokenTable, TokenRadiiAndMotion } from "./token-table";
import { ContrastChecker } from "./contrast-checker";
import { ZIndexStack } from "./z-index-stack";
import { SurfaceVisualizer } from "./surface-visualizer";
import { RuleCatalog } from "./rule-catalog";
import { ComponentPreview } from "./component-preview";
import { VariantMatrix } from "./variant-matrix";
import { StateMatrix } from "./state-matrix";
import { ContractTable } from "./contract-table";
import { DataSlotTable } from "./data-slot-table";
import { DoDont } from "./do-dont";
import { BlockDemo } from "./block-demo";
import { ComponentCatalog } from "./component-catalog";
import { BlockCatalog } from "./block-catalog";
import {
  DataNavigationKitchenSink,
  FormsActionsKitchenSink,
  FoundationsKitchenSink,
  OverlaysKitchenSink,
} from "./kitchen-sink-views";
import { ComponentDemo } from "@/components/demos";

export function PageEnhancements({ slug }: { slug: string }) {
  if (slug === "tokens") {
    return (
      <section className="mt-8 grid gap-8">
        <div>
          <h2 className="mb-3 text-xl font-semibold tracking-tight">Tabla de tokens semánticos</h2>
          <TokenTable />
        </div>
        <div>
          <h2 className="mb-3 text-xl font-semibold tracking-tight">Explora las 3 capas</h2>
          <TokenGrid />
        </div>
        <div>
          <h2 className="mb-3 text-xl font-semibold tracking-tight">Verificador de contraste (R5)</h2>
          <ContrastChecker />
        </div>
        <div>
          <h2 className="mb-3 text-xl font-semibold tracking-tight">Jerarquía z-index (R15)</h2>
          <ZIndexStack />
        </div>
        <div>
          <h2 className="mb-3 text-xl font-semibold tracking-tight">Radio y motion</h2>
          <TokenRadiiAndMotion />
        </div>
      </section>
    );
  }

  if (slug === "surfaces") {
    return (
      <section className="mt-8 grid gap-8">
        <div>
          <h2 className="mb-3 text-xl font-semibold tracking-tight">Visualizador de superficies</h2>
          <SurfaceVisualizer />
        </div>
        <div>
          <h2 className="mb-3 text-xl font-semibold tracking-tight">Jerarquía z-index</h2>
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
        <h2 className="mb-3 text-xl font-semibold tracking-tight">Catálogo interactivo</h2>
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
    return (
      <section className="mt-8 grid gap-6">
        <div>
          <h2 className="mb-2 text-xl font-semibold tracking-tight">Vista previa en vivo</h2>
          <ComponentPreview name={name}>
            <ComponentDemo name={name} />
          </ComponentPreview>
        </div>
        <div>
          <h2 className="mb-2 text-xl font-semibold tracking-tight">Variantes y tamaños</h2>
          <VariantMatrix component={name} />
        </div>
        <div>
          <h2 className="mb-2 text-xl font-semibold tracking-tight">Estados</h2>
          <StateMatrix component={name} />
        </div>
        <div>
          <h2 className="mb-2 text-xl font-semibold tracking-tight">Anatomía y slots</h2>
          <DataSlotTable component={name} />
        </div>
        <div>
          <h2 className="mb-2 text-xl font-semibold tracking-tight">Contrato de API</h2>
          <ContractTable component={name} />
        </div>
        <div>
          <h2 className="mb-2 text-xl font-semibold tracking-tight">Guía de uso</h2>
          <DoDont
            do={{
              title: "Correcto",
              description: "Usa tokens semánticos y deja que el consumidor pase className (R1, R7).",
            }}
            dont={{
              title: "Incorrecto",
              description: "No uses hex, colores fijos ni z-index mágicos dentro de componentes.",
            }}
          />
        </div>
      </section>
    );
  }

  if (slug.startsWith("blocks/")) {
    const name = slug.split("/")[1];
    if (!name) return null;
    return (
      <section className="mt-8 grid gap-6">
        <div>
          <h2 className="mb-2 text-xl font-semibold tracking-tight">Demo interactiva</h2>
          <BlockDemo name={name} />
        </div>
        <div>
          <h2 className="mb-2 text-xl font-semibold tracking-tight">Contrato</h2>
          <ContractTable component={name} />
        </div>
      </section>
    );
  }

  return null;
}
