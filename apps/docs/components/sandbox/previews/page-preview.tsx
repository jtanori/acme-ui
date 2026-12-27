"use client";

import { Button } from "@/components/ui/button";
import { PageActions, PageContainer, PageDescription, PageHeader, PageTitle } from "@/components/ui/page";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;
const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

export function PagePreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => (
    <PageContainer className="w-full max-w-lg p-0">
      <PageHeader>
        <div>
          <PageTitle>{asString(props, "title", "Proyectos")}</PageTitle>
          <PageDescription>{asString(props, "description", "3 activos · 1 archivado.")}</PageDescription>
        </div>
        {asBoolean(props, "actions") ? (
          <PageActions>
            <Button variant="outline" size="sm">
              Exportar
            </Button>
            <Button size="sm">Nuevo proyecto</Button>
          </PageActions>
        ) : null}
      </PageHeader>
    </PageContainer>
  ))(props, update);
}
