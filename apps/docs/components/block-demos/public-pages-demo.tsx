"use client";

import * as React from "react";

import {
  PublicContactPage,
  PublicDocumentPage,
  PublicUnsubscribePage,
  type PublicPageNavItem,
} from "@/components/blocks/public-pages/page";

type DemoPage = "terms" | "about" | "privacy" | "contact" | "unsubscribe";

const NAV: PublicPageNavItem[] = [
  { id: "terms", label: "Términos", href: "#terms" },
  { id: "about", label: "About", href: "#about" },
  { id: "privacy", label: "Privacidad", href: "#privacy" },
  { id: "contact", label: "Contacto", href: "#contact" },
  { id: "unsubscribe", label: "Baja", href: "#unsubscribe" },
];

export function PublicPagesDemo() {
  const [page, setPage] = React.useState<DemoPage>("terms");
  const [contactPending, setContactPending] = React.useState(false);
  const [contactSuccess, setContactSuccess] = React.useState<string | undefined>();
  const [unsubscribeState, setUnsubscribeState] = React.useState<
    "idle" | "loading" | "valid" | "success"
  >("idle");

  const DemoLink = React.useCallback(
    ({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) => (
      <button
        type="button"
        className={className}
        onClick={() => setPage((href.replace("#", "") || "terms") as DemoPage)}
      >
        {children}
      </button>
    ),
    []
  );

  const layoutProps = {
    brand: <span className="text-sm font-semibold tracking-tight">Marca de ejemplo</span>,
    nav: NAV,
    linkComponent: DemoLink,
    footer: <span>Pie público de ejemplo · contenido placeholder, no es texto legal real.</span>,
  };

  if (page === "contact") {
    return (
      <PublicContactPage
        {...layoutProps}
        title="Contacto"
        description="Formulario de contacto con estado controlado por el consumidor."
        isPending={contactPending}
        success={contactSuccess}
        onSubmit={async () => {
          setContactPending(true);
          setContactSuccess(undefined);
          await new Promise((resolve) => setTimeout(resolve, 400));
          setContactPending(false);
          setContactSuccess("Mensaje enviado (demo del consumidor).");
        }}
      />
    );
  }

  if (page === "unsubscribe") {
    return (
      <PublicUnsubscribePage
        {...layoutProps}
        title="Baja de correos"
        description="El estado de baja lo controla el consumidor; no se simula éxito."
        state={unsubscribeState}
        onSubmit={async () => {
          setUnsubscribeState("loading");
          await new Promise((resolve) => setTimeout(resolve, 300));
          setUnsubscribeState("valid");
        }}
        onConfirm={async () => {
          setUnsubscribeState("loading");
          await new Promise((resolve) => setTimeout(resolve, 300));
          setUnsubscribeState("success");
        }}
      />
    );
  }

  const content: Record<Exclude<DemoPage, "contact" | "unsubscribe">, { title: string; description: string }> = {
    terms: {
      title: "Términos del servicio",
      description: "Placeholder de ejemplo; el consumidor aporta el texto aprobado.",
    },
    about: {
      title: "Acerca de",
      description: "Página pública simple con secciones configurables.",
    },
    privacy: {
      title: "Aviso de privacidad",
      description: "Placeholder de ejemplo; el consumidor aporta el aviso aprobado.",
    },
  };

  return (
    <PublicDocumentPage
      {...layoutProps}
      title={content[page].title}
      description={content[page].description}
      meta={{ updatedAt: "2026-12-27", version: "1.0" }}
      sections={[
        {
          id: "seccion-1",
          title: "Sección de ejemplo",
          content: <p>Contenido provisto por el consumidor mediante secciones o children.</p>,
        },
        {
          id: "seccion-2",
          title: "Datos y contacto",
          content: <p>Sin marca, URL ni texto legal hardcodeados en el block.</p>,
        },
      ]}
    />
  );
}
