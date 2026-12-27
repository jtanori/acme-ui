"use client";

import * as React from "react";

import { AppHeaderBlock } from "@/components/blocks/header/page";

/** Code-split: el chunk se pide solo en la página del block (ver #134). */
export function HeaderDemo() {
  const [crumbPath, setCrumbPath] = React.useState<"proyectos" | "facturas">("proyectos");
  const lastCrumb = crumbPath === "proyectos" ? "Proyectos" : "Facturas";

  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-2 text-sm">
        <button
          type="button"
          onClick={() => setCrumbPath((value) => (value === "proyectos" ? "facturas" : "proyectos"))}
          className="rounded-md border border-border px-2 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Cambiar ruta
        </button>
        <span className="text-xs text-muted-foreground">Migaja actual: {lastCrumb}</span>
      </div>
      <div className="overflow-hidden rounded-lg border border-border">
        <AppHeaderBlock breadcrumbs={[{ label: "Inicio", href: "#" }, { label: lastCrumb }]} />
      </div>
    </div>
  );
}
