"use client";

import * as React from "react";

import { FooterBlock } from "@/components/blocks/footer/page";

/** Code-split: el chunk se pide solo en la página del block (ver #134). */
export function FooterDemo() {
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <FooterBlock
        columns={[
          { title: "Producto", links: [{ label: "Componentes", href: "#componentes" }, { label: "Bloques", href: "#bloques" }] },
          { title: "Recursos", links: [{ label: "Docs", href: "#docs" }, { label: "Tokens", href: "#tokens" }] },
          { title: "Empresa", links: [{ label: "Privacidad", href: "#privacidad" }, { label: "Contacto", href: "#contacto" }] },
        ]}
      />
    </div>
  );
}
