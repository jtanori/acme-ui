"use client";

import * as React from "react";

import { FooterBlock } from "@/components/blocks/footer/page";

/** Code-split: el chunk se pide solo en la página del block (ver #134). */
export function FooterDemo() {
  const [withNewsletter, setWithNewsletter] = React.useState(true);
  const [fail, setFail] = React.useState(false);

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button
          type="button"
          onClick={() => setWithNewsletter((value) => !value)}
          aria-pressed={withNewsletter}
          className="rounded-md border border-border px-2 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {withNewsletter ? "Ocultar boletín" : "Mostrar boletín"}
        </button>
        {withNewsletter ? (
          <button
            type="button"
            onClick={() => setFail((value) => !value)}
            aria-pressed={fail}
            className="rounded-md border border-border px-2 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {fail ? "Simular éxito" : "Simular error"}
          </button>
        ) : null}
      </div>
      <div className="overflow-hidden rounded-lg border border-border">
        <FooterBlock
          columns={[
            { title: "Producto", links: [{ label: "Componentes", href: "#componentes" }, { label: "Bloques", href: "#bloques" }] },
            { title: "Recursos", links: [{ label: "Docs", href: "#docs" }, { label: "Tokens", href: "#tokens" }] },
            { title: "Empresa", links: [{ label: "Privacidad", href: "#privacidad" }, { label: "Contacto", href: "#contacto" }] },
          ]}
          onSubscribe={
            withNewsletter
              ? async () => {
                  await new Promise((resolve) => setTimeout(resolve, 300));
                  if (fail) throw new Error("demo subscribe failure");
                }
              : undefined
          }
          newsletterErrorMessage="No se pudo completar la suscripción. Inténtalo de nuevo."
        />
      </div>
    </div>
  );
}
