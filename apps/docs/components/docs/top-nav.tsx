"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, ExternalLink, Menu } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { SidebarNav } from "@/components/docs/sidebar-nav";
import { DocsSearch, SEARCH_ITEMS } from "@/components/docs/docs-search";

interface Breadcrumb {
  label: string;
  href?: string;
}

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.replace(/\/+$/, "");
  }
  return pathname;
}

function getBreadcrumbs(pathname: string): Breadcrumb[] {
  const normalized = normalizePath(pathname);

  if (normalized === "/docs") {
    return [{ label: "Getting started" }];
  }

  const blockContractMatch = normalized.match(/^\/docs\/blocks\/([^/]+)\/docs$/);
  if (blockContractMatch) {
    const blockName = blockContractMatch[1];
    const blockItem = SEARCH_ITEMS.find(
      (candidate) => candidate.group === "blocks" && candidate.name === blockName
    );
    return [
      { label: "Bloques", href: "/docs/blocks" },
      { label: blockItem?.name ?? blockName, href: `/docs/blocks/${blockName}` },
      { label: "Docs" },
    ];
  }

  const item = SEARCH_ITEMS.find((candidate) => candidate.href === normalized);
  if (item) {
    if (item.group === "components") {
      return [
        { label: "Componentes", href: "/docs/components" },
        { label: item.title },
      ];
    }
    if (item.group === "blocks") {
      return [
        { label: "Bloques", href: "/docs/blocks" },
        { label: item.name },
      ];
    }
    if (item.group === "kitchen-sink") {
      return [
        { label: "Kitchen Sink", href: "/docs/kitchen-sink/foundations" },
        { label: item.title },
      ];
    }
    if (item.group === "agents") {
      return [{ label: "Agentes", href: "/docs/agents" }, { label: item.title }];
    }
    return [{ label: "Docs", href: "/docs" }, { label: item.title }];
  }

  if (normalized === "/docs/components") return [{ label: "Componentes" }];
  if (normalized === "/docs/blocks") return [{ label: "Bloques" }];
  if (normalized === "/docs/kitchen-sink") return [{ label: "Kitchen Sink" }];

  return [{ label: "Docs", href: "/docs" }];
}

export function TopNavBar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const breadcrumbs = getBreadcrumbs(pathname);

  return (
    <header className="sticky top-0 z-(--z-sticky) w-full shrink-0 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="flex h-14 items-center gap-3 px-4">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger
            className={buttonVariants({
              variant: "ghost",
              size: "icon",
              className: "md:hidden",
            })}
            aria-label="Abrir navegación"
          >
            <Menu aria-hidden="true" />
          </SheetTrigger>
          <SheetContent side="left" className="flex w-80 flex-col gap-0 p-0">
            <SheetHeader className="border-b border-border p-4 pr-12">
              <SheetTitle>ACME-UI</SheetTitle>
              <SheetDescription className="sr-only">
                Navegación de la documentación
              </SheetDescription>
            </SheetHeader>
            <div className="min-h-0 flex-1 overflow-y-auto p-3">
              <SidebarNav onNavigate={() => setMobileOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>

        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-foreground">
          <span className="flex size-6 items-center justify-center rounded-sm bg-primary font-mono text-xs font-bold text-primary-foreground">
            A
          </span>
          <span className="hidden sm:inline">ACME-UI</span>
        </Link>

        <nav aria-label="Ubicación actual" className="ml-2 hidden min-w-0 items-center md:flex">
          <ol className="flex min-w-0 items-center gap-2">
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              return (
                <li key={`${crumb.label}-${index}`} className="flex min-w-0 items-center gap-2">
                  {index > 0 && (
                    <ChevronRight
                      aria-hidden="true"
                      className="size-4 shrink-0 text-muted-foreground"
                    />
                  )}
                  {crumb.href && !isLast ? (
                    <Link
                      href={crumb.href}
                      className="truncate text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span
                      aria-current={isLast ? "page" : undefined}
                      className="truncate text-sm font-medium text-foreground"
                    >
                      {crumb.label}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <DocsSearch />
          <ThemeToggle />
          <a
            href="https://github.com/jtanori/acme-ui"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub de ACME-UI"
            className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <ExternalLink aria-hidden="true" className="size-4" />
          </a>
        </div>
      </div>
    </header>
  );
}
