"use client";

import * as React from "react";
import { AtSign, Globe, Mail, Rss, Share2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export type FooterColumn = {
  title: string;
  links: Array<{ label: string; href: string }>;
};

export type FooterMessages = {
  newsletterLabel: string;
  newsletterErrorMessage: string;
  newsletterPlaceholder: string;
  newsletterSubmit: string;
  newsletterPending: string;
  newsletterSuccess: string;
  newsletterIdle: string;
};

export const defaultFooterMessages: FooterMessages = {
  newsletterLabel: "Recibe las novedades",
  newsletterErrorMessage: "No se pudo completar la suscripción. Inténtalo de nuevo.",
  newsletterPlaceholder: "tu@empresa.com",
  newsletterSubmit: "Suscribirme",
  newsletterPending: "Enviando…",
  newsletterSuccess: "Listo: revisa tu correo para confirmar.",
  newsletterIdle: "Un correo al mes. Sin ruido.",
};

type FooterBlockProps = {
  brand?: string;
  tagline?: string;
  columns?: FooterColumn[];
  socials?: Array<{ label: string; href: string; icon?: SocialIcon }>;
  newsletterLabel?: string;
  newsletterErrorMessage?: string;
  legal?: string;
  onSubscribe?: (email: string) => void | Promise<void>;
  messages?: Partial<FooterMessages>;
  /** Componente de enlace del consumidor (`next/link`, React Router Link…); default `<a>`. */
  linkComponent?: React.ElementType;
};

const DEFAULT_COLUMNS: FooterColumn[] = [
  {
    title: "Producto",
    links: [
      { label: "Componentes", href: "#componentes" },
      { label: "Bloques", href: "#bloques" },
      { label: "Changelog", href: "#changelog" },
    ],
  },
  {
    title: "Recursos",
    links: [
      { label: "Documentación", href: "#docs" },
      { label: "Tokens", href: "#tokens" },
      { label: "Reglas", href: "#reglas" },
    ],
  },
  {
    title: "Empresa",
    links: [
      { label: "Sobre nosotros", href: "#nosotros" },
      { label: "Privacidad", href: "#privacidad" },
      { label: "Contacto", href: "#contacto" },
    ],
  },
];

/**
 * lucide-react ya no incluye iconos de marca (GitHub, X, LinkedIn…), así que el
 * block no los inventa: el consumidor elige un icono genérico disponible o deja
 * que se muestre el nombre abreviado. Un hueco vacío nunca es la opción.
 */
type SocialIcon = "globe" | "mail" | "rss" | "share" | "at";

const SOCIAL_ICONS = { globe: Globe, mail: Mail, rss: Rss, share: Share2, at: AtSign } as const;

/**
 * Pie de sitio público: marca + resumen, columnas de enlaces, alta en el boletín
 * con `<form>` real (validación nativa + `aria-describedby` para el estado) y fila
 * legal. A diferencia del `footer` de la app — que suele ser una barra mínima — este
 * cierra una página de marketing.
 */
export function FooterBlock({
  brand = "ACME-UI",
  tagline = "Design system compatible con shadcn/ui sobre tokens OKLCH, contratos inmutables y máquinas de estado.",
  columns = DEFAULT_COLUMNS,
  socials = [
    { label: "GitHub", href: "#github" },
    { label: "Twitter", href: "#twitter" },
    { label: "LinkedIn", href: "#linkedin" },
  ],
  newsletterLabel,
  newsletterErrorMessage,
  legal = `© ${new Date().getFullYear()} ACME-UI. Todos los derechos reservados.`,
  onSubscribe,
  messages,
  linkComponent,
}: FooterBlockProps) {
  const Link = linkComponent ?? "a";
  const t = { ...defaultFooterMessages, ...messages };
  const resolvedNewsletterLabel = newsletterLabel ?? t.newsletterLabel;
  const resolvedNewsletterErrorMessage =
    newsletterErrorMessage ?? t.newsletterErrorMessage;
  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "pending" | "done" | "error">("idle");

  async function handleSubscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!onSubscribe) return;
    setStatus("pending");
    try {
      await onSubscribe(email);
      setStatus("done");
      setEmail("");
    } catch {
      setStatus("error");
    }
  }

  const statusMessage =
    status === "pending"
      ? t.newsletterPending
      : status === "done"
        ? t.newsletterSuccess
        : status === "error"
          ? resolvedNewsletterErrorMessage
          : t.newsletterIdle;

  return (
    <footer data-slot="footer" className="border-t border-border/80 bg-muted/20">
      <div className="mx-auto w-full max-w-6xl px-4 py-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="grid content-start gap-3 lg:col-span-2">
            <span className="text-sm font-semibold tracking-tight">{brand}</span>
            <p className="max-w-sm text-sm text-muted-foreground">{tagline}</p>
            <div className="flex items-center gap-1">
              {socials.map((social) => {
                const Icon = social.icon ? SOCIAL_ICONS[social.icon] : undefined;
                return (
                  <Button key={social.label} asChild variant="ghost" size="icon">
                    <a href={social.href} aria-label={social.label}>
                      {Icon ? (
                        <Icon aria-hidden="true" className="size-4" />
                      ) : (
                        <span aria-hidden="true" className="text-xs font-medium">
                          {social.label.slice(0, 2)}
                        </span>
                      )}
                    </a>
                  </Button>
                );
              })}
            </div>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title} className="grid content-start gap-2">
              <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {column.title}
              </span>
              <ul className="grid gap-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="rounded-md text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 grid gap-6 border-t border-border pt-6 md:grid-cols-2 md:items-center">
          {onSubscribe ? (
            <form className="grid gap-2" onSubmit={handleSubscribe}>
              <Label htmlFor="footer-newsletter">{resolvedNewsletterLabel}</Label>
              <div className="flex max-w-sm items-center gap-2">
                <Input
                  id="footer-newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={t.newsletterPlaceholder}
                  aria-describedby="footer-newsletter-status"
                  disabled={status === "pending"}
                />
                <Button type="submit" loading={status === "pending"}>
                  {t.newsletterSubmit}
                </Button>
              </div>
              <p
                id="footer-newsletter-status"
                role={status === "error" ? "alert" : "status"}
                className="text-xs text-muted-foreground"
              >
                {statusMessage}
              </p>
            </form>
          ) : null}

          <p
            className={cn(
              "text-xs text-muted-foreground md:text-right",
              !onSubscribe && "md:col-span-2"
            )}
          >
            {legal}
          </p>
        </div>
      </div>
    </footer>
  );
}
