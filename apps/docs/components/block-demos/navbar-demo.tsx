"use client";

import * as React from "react";

import { NavbarBlock } from "@/components/blocks/navbar/page";

/** Code-split: el chunk se pide solo en la página del block (ver #134). */
export function NavbarDemo() {
  const [secondary, setSecondary] = React.useState(true);

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button
          type="button"
          onClick={() => setSecondary((value) => !value)}
          aria-pressed={secondary}
          className="rounded-md border border-border px-2 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {secondary ? "Ocultar CTA secundaria" : "Mostrar CTA secundaria"}
        </button>
      </div>
      <div className="overflow-hidden rounded-lg border border-border">
        <NavbarBlock
          brandHref="#inicio"
          secondaryCta={secondary ? { label: "Ver demo", href: "#demo" } : undefined}
          items={[
            {
              label: "Producto",
              links: [
                { label: "Componentes", href: "#componentes", description: "35 primitivos con contrato" },
                { label: "Bloques", href: "#bloques", description: "Pantallas completas listas" },
              ],
            },
            { label: "Precios", href: "#precios" },
          ]}
        />
      </div>
    </div>
  );
}
