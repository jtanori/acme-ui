"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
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

export const SEARCH_ITEMS = [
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

/**
 * Shared ⌘K documentation search (trigger + dialog). Used by the docs
 * top-nav and the home navbar. Extracted verbatim from `top-nav.tsx`.
 */
export function DocsSearch() {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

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
    <>
      <button
        type="button"
        onClick={() => setSearchOpen(true)}
        aria-keyshortcuts="Meta+K Control+K"
        className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-muted/40 px-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <Search aria-hidden="true" className="size-4" />
        <span className="sr-only">Buscar en la documentación</span>
        <span className="hidden lg:inline">Buscar…</span>
        <Kbd className="hidden lg:inline-flex">⌘K</Kbd>
      </button>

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
                        ? "flex w-full items-center justify-between gap-3 rounded-md bg-primary/10 px-3 py-2 text-left text-primary-soft-foreground"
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
    </>
  );
}
