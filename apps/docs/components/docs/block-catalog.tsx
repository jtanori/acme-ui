"use client";

import * as React from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import catalogData from "@/lib/generated/catalog.json";

interface CatalogItem {
  name: string;
  title: string;
  href: string;
  description?: string;
  registryDependencies?: string[];
}

interface CatalogSection {
  id: string;
  label: string;
  group: string;
  count: number;
  items: CatalogItem[];
}

const catalog = catalogData as { sections: CatalogSection[] };
const blockSection = catalog.sections.find((section) => section.group === "blocks");
const blockItems = blockSection?.items ?? [];

export function BlockCatalog() {
  const [query, setQuery] = React.useState("");
  const normalizedQuery = query.trim().toLowerCase();

  const visibleItems = blockItems.filter((item) => {
    if (!normalizedQuery) return true;
    return `${item.name} ${item.title} ${item.description ?? ""}`
      .toLowerCase()
      .includes(normalizedQuery);
  });

  return (
    <section className="mt-8 grid gap-6" aria-label="Catálogo de bloques">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
          {visibleItems.length} de {blockItems.length} bloques
        </p>
        <div className="relative w-full sm:max-w-xs">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar bloques…"
            aria-label="Buscar bloques"
            className="pl-9"
          />
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No hay bloques que coincidan con “{query.trim()}”.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {visibleItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-base font-semibold text-foreground transition-colors group-hover:text-primary">
                  {item.title}
                </h2>
                <Badge variant="secondary" className="font-mono">
                  {item.name}
                </Badge>
              </div>
              {item.description && (
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              )}
              {item.registryDependencies && item.registryDependencies.length > 0 && (
                <p className="mt-3 font-mono text-xs text-muted-foreground">
                  {item.registryDependencies.length} dependencias de registry
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
