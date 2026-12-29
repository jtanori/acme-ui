"use client";

import * as React from "react";
import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export type NavbarLink = {
  label: string;
  href: string;
  description?: string;
};

export type NavbarItem = {
  label: string;
  href?: string;
  links?: NavbarLink[];
};

export type NavbarMessages = {
  navLabel: string;
  openMenu: string;
};

export const defaultNavbarMessages: NavbarMessages = {
  navLabel: "Navegación del sitio",
  openMenu: "Abrir menú",
};

type NavbarBlockProps = {
  brand?: React.ReactNode;
  /** Destino de la marca; por defecto `/`. El consumidor debe pasar su ruta real. */
  brandHref?: string;
  items?: NavbarItem[];
  ctaLabel?: string;
  ctaHref?: string;
  secondaryCta?: { label: string; href: string };
  /** `aria-label` de la navegación: dos navbar en una página necesitan nombres distintos. */
  navLabel?: string;
  messages?: Partial<NavbarMessages>;
  /** Componente de enlace del consumidor (`next/link`, React Router Link…); default `<a>`. */
  linkComponent?: React.ElementType;
  /** Controles extra a la derecha (búsqueda, tema, etc.). */
  actions?: React.ReactNode;
};

const DEFAULT_ITEMS: NavbarItem[] = [
  {
    label: "Producto",
    links: [
      { label: "Componentes", href: "#componentes", description: "35 primitivos con contrato" },
      { label: "Bloques", href: "#bloques", description: "Pantallas completas listas" },
      { label: "Tokens", href: "#tokens", description: "OKLCH con contraste verificado" },
    ],
  },
  {
    label: "Recursos",
    links: [
      { label: "Documentación", href: "#docs", description: "Guías y recetas" },
      { label: "Changelog", href: "#changelog", description: "Qué cambió y por qué" },
    ],
  },
  { label: "Precios", href: "#precios" },
];

/**
 * Barra de navegación de un sitio público (marketing): enlaces con submenú en
 * `NavigationMenu` y una hoja para móvil. Sticky con el z-tier del sistema y
 * desenfoque (R29); no es el header de una app autenticada (ver block `header`).
 */
export function NavbarBlock({
  brand = "ACME-UI",
  brandHref = "/",
  items = DEFAULT_ITEMS,
  ctaLabel = "Empezar",
  ctaHref = "#empezar",
  secondaryCta,
  navLabel,
  messages,
  linkComponent,
  actions,
}: NavbarBlockProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const Link = linkComponent ?? "a";
  const t = { ...defaultNavbarMessages, ...messages };
  const resolvedNavLabel = navLabel ?? t.navLabel;

  return (
    <header
      data-slot="navbar"
      className="sticky top-0 z-(--z-header) w-full border-b border-border/80 bg-background/80 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href={brandHref}
          className="flex items-center gap-2 rounded-md text-sm font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <span
            aria-hidden="true"
            className="grid size-7 place-items-center rounded-md bg-primary text-xs font-bold text-primary-foreground"
          >
            A
          </span>
          {brand}
        </Link>

        <div className="hidden md:flex">
          <NavigationMenu aria-label={resolvedNavLabel}>
            <NavigationMenuList>
              {items.map((item) => (
                <NavigationMenuItem key={item.label}>
                  {item.links ? (
                    <>
                      <NavigationMenuTrigger>{item.label}</NavigationMenuTrigger>
                      <NavigationMenuContent>
                        <ul className="grid w-72 gap-1 p-2">
                          {item.links.map((link) => (
                            <li key={link.label}>
                              <NavigationMenuLink
                                asChild
                                className="block rounded-md p-2 outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                              >
                                <Link href={link.href}>
                                  <span className="text-sm font-medium">{link.label}</span>
                                  {link.description && (
                                    <span className="block text-xs text-muted-foreground">
                                      {link.description}
                                    </span>
                                  )}
                                </Link>
                              </NavigationMenuLink>
                            </li>
                          ))}
                        </ul>
                      </NavigationMenuContent>
                    </>
                  ) : (
                    <NavigationMenuLink
                      asChild
                      className="inline-flex h-9 items-center rounded-md px-3 text-sm font-medium outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <Link href={item.href ?? "#"}>{item.label}</Link>
                    </NavigationMenuLink>
                  )}
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        <div className="flex items-center gap-2">
          {actions}
          {secondaryCta && (
            <Button asChild variant="ghost" className="hidden sm:inline-flex">
              <Link href={secondaryCta.href}>{secondaryCta.label}</Link>
            </Button>
          )}
          <Button asChild className="hidden sm:inline-flex">
            <Link href={ctaHref}>{ctaLabel}</Link>
          </Button>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden" aria-label={t.openMenu}>
                <Menu aria-hidden="true" className="size-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle>{brand}</SheetTitle>
              </SheetHeader>
              <nav aria-label={resolvedNavLabel} className="mt-4 grid gap-4 px-4">
                {items.map((item) => (
                  <div key={item.label} className="grid gap-1">
                    <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {item.label}
                    </span>
                    {(item.links ?? [{ label: item.label, href: item.href ?? "#" }]).map((link) => (
                      <Link
                        key={link.label}
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className="rounded-md px-2 py-1 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                ))}
                <Button asChild className="mt-2">
                  <Link href={ctaHref} onClick={() => setMobileOpen(false)}>
                    {ctaLabel}
                  </Link>
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
