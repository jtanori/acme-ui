"use client";

import * as React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ComponentPreview } from "./component-preview";
import { VariantMatrix } from "./variant-matrix";
import { StateMatrix } from "./state-matrix";
import { DataSlotTable } from "./data-slot-table";
import { ContractTable } from "./contract-table";
import { InstallCommand } from "./install-command";
import { BlockInstallCommand } from "./block-install-command";
import { BlockDemo } from "./block-demo";
import { ComponentSectionInfo } from "./component-section-info";
import { A11yNotes } from "./a11y-notes";
import { ComponentSandbox } from "@/components/sandbox/component-sandbox";
import { ComponentDemo } from "@/components/demos";
import { getComponentApplicability } from "@/lib/component-applicability";

export function ComponentDetailTabs({
  name,
  kind,
}: {
  name: string;
  kind: "component" | "block";
}) {
  const isComponent = kind === "component";
  const applicability = isComponent ? getComponentApplicability(name) : undefined;

  return (
    <Tabs defaultValue="examples" className="mt-6">
      <TabsList className="w-full justify-start overflow-x-auto">
        <TabsTrigger value="examples">Ejemplos & Estados</TabsTrigger>
        {isComponent && <TabsTrigger value="sandbox">Sandbox</TabsTrigger>}
        <TabsTrigger value="install">Instalación</TabsTrigger>
        <TabsTrigger value="api">API Props</TabsTrigger>
        <TabsTrigger value="a11y">A11y</TabsTrigger>
      </TabsList>

      <TabsContent value="examples" className="mt-6 grid gap-6">
        {isComponent ? (
          <>
            <div>
              <h2 className="mb-2 text-xl font-semibold tracking-tight">Vista previa en vivo</h2>
              <ComponentPreview name={name}>
                <ComponentDemo name={name} />
              </ComponentPreview>
            </div>
            <div>
              <h2 className="mb-2 text-xl font-semibold tracking-tight">Variantes y tamaños</h2>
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
              <h2 className="mb-2 text-xl font-semibold tracking-tight">Estados</h2>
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
          </>
        ) : (
          <div>
            <h2 className="mb-2 text-xl font-semibold tracking-tight">Demo interactiva</h2>
            <BlockDemo name={name} />
          </div>
        )}
      </TabsContent>

      <TabsContent value="sandbox" className="mt-6">
        {isComponent && <ComponentSandbox component={name} />}
      </TabsContent>

      <TabsContent value="install" className="mt-6">
        {isComponent ? <InstallCommand item={name} /> : <BlockInstallCommand block={name} />}
      </TabsContent>

      <TabsContent value="api" className="mt-6 grid gap-6">
        <div>
          <h2 className="mb-2 text-xl font-semibold tracking-tight">Contrato de API</h2>
          <ContractTable component={name} />
        </div>
        {isComponent && (
          <div>
            <h2 className="mb-2 text-xl font-semibold tracking-tight">Anatomía y slots</h2>
            <DataSlotTable component={name} />
          </div>
        )}
      </TabsContent>

      <TabsContent value="a11y" className="mt-6 grid gap-6">
        <div>
          <h2 className="mb-2 text-xl font-semibold tracking-tight">Accesibilidad del contrato</h2>
          <A11yNotes name={name} />
        </div>
      </TabsContent>
    </Tabs>
  );
}
