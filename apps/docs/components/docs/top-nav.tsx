"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronRight, ExternalLink, Menu, Search } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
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
import catalogData from "@/lib/generated/catalog.json";

interface CatalogItem {
  name: string;
  title: string;
  href: string;
  description?: string;
}

interface CatalogSection {
  id: string;
  label: string;
  group: string;
  count: number;
  items: CatalogItem[];
}

const catalog = catalogData as { sections: CatalogSection[]; ecosystem?: CatalogItem[] };

const SEARCH_ITEMS = [
  ...catalog.sections.flatMap((section) =>
    section.items.map((item) => ({
      ...item,
      sectionLabel: section.label,
      group: section.group,
    }))
  ),
  ...(catalog.ecosystem ?? []).map((item) => ({
    ...item,
    sectionLabel: "Ecosistema",
    group: "foundations",
  })),
];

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
    return [{ label: "Docs", href: "/docs" }, { label: item.title }];
  }

  if (normalized === "/docs/components") return [{ label: "Componentes" }];
  if (normalized === "/docs/blocks") return [{ label: "Bloques" }];
  if (normalized === "/docs/kitchen-sink") return [{ label: "Kitchen Sink" }];

  return [{ label: "Docs", href: "/docs" }];
}

export function TopNavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const breadcrumbs = getBreadcrumbs(pathname);

  const normalizedQuery = query.trim().toLowerCase();
  const results = SEARCH_ITEMS.filter((item) => {
    if (!normalizedQuery) return true;
    return `${item.name} ${item.title} ${item.description ?? ""} ${item.sectionLabel}`
      .toLowerCase()
      .includes(normalizedQuery);
  });

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  React.useEffect(() => {
    if (!searchOpen) return;
    setQuery("");
    setActiveIndex(0);
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [searchOpen]);

  React.useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  React.useEffect(() => {
    if (!searchOpen) return;
    const active = document.getElementById(`search-result-${activeIndex}`);
    active?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, searchOpen, query]);

  const openResult = (href: string) => {
    setSearchOpen(false);
    router.push(href);
  };

  const onSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, Math.max(results.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const item = results[activeIndex];
      if (item) openResult(item.href);
    }
  };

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
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Buscar en la documentación"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-muted/40 px-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <Search aria-hidden="true" className="size-4" />
            <span className="hidden lg:inline">Buscar…</span>
            <Kbd className="hidden lg:inline-flex">⌘K</Kbd>
          </button>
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

      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="max-w-xl gap-3 p-4">
          <DialogTitle className="sr-only">Buscar en la documentación</DialogTitle>
          <DialogDescription className="sr-only">
            Busca componentes, bloques y páginas de documentación. Usa flechas para navegar y Enter para abrir.
          </DialogDescription>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={onSearchKeyDown}
              placeholder="Buscar componentes, bloques y docs…"
              aria-label="Buscar componentes, bloques y docs"
              role="combobox"
              aria-expanded="true"
              aria-autocomplete="list"
              aria-controls="search-results"
              aria-activedescendant={
                results[activeIndex] ? `search-result-${activeIndex}` : undefined
              }
              className="pl-9"
            />
          </div>
          {results.length === 0 ? (
            <p className="p-4 text-center text-sm text-muted-foreground">
              No hay resultados para “{query.trim()}”.
            </p>
          ) : (
            <div
              id="search-results"
              role="listbox"
              aria-label="Resultados de búsqueda"
              className="grid max-h-80 gap-1 overflow-y-auto"
            >
              {results.map((item, index) => {
                const active = index === activeIndex;
                return (
                  <button
                    key={`${item.group}-${item.href}`}
                    id={`search-result-${index}`}
                    type="button"
                    role="option"
                    tabIndex={-1}
                    aria-selected={active}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => openResult(item.href)}
                    className={
                      active
                        ? "flex w-full items-center justify-between gap-3 rounded-md bg-primary/10 px-3 py-2 text-left text-primary"
                        : "flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-foreground transition-colors hover:bg-accent"
                    }
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{item.title}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {item.sectionLabel}
                        {item.description ? ` · ${item.description}` : ""}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-xs text-muted-foreground">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </header>
  );
}
