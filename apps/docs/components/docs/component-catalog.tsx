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
const componentSections = catalog.sections.filter((section) => section.group === "components");

export function ComponentCatalog() {
  const [query, setQuery] = React.useState("");
  const normalizedQuery = query.trim().toLowerCase();

  const visibleSections = componentSections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => {
        if (!normalizedQuery) return true;
        return `${item.name} ${item.title} ${item.description ?? ""}`
          .toLowerCase()
          .includes(normalizedQuery);
      }),
    }))
    .filter((section) => section.items.length > 0);

  const resultCount = visibleSections.reduce((total, section) => total + section.items.length, 0);

  return (
    <section className="mt-8 grid gap-8" aria-label="Catálogo de componentes">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
          {resultCount} de {componentSections.reduce((total, section) => total + section.count, 0)} componentes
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
            placeholder="Buscar componentes…"
            aria-label="Buscar componentes"
            className="pl-9"
          />
        </div>
      </div>

      {visibleSections.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No hay componentes que coincidan con “{query.trim()}”.
        </p>
      ) : (
        visibleSections.map((section) => (
          <div key={section.id}>
            <div className="mb-3 flex items-center gap-2">
              <h2 className="text-xl font-semibold tracking-tight">{section.label}</h2>
              <Badge variant="secondary" className="font-mono">
                {section.count}
              </Badge>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {section.items.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="group rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                      {item.title}
                    </h3>
                    <Badge variant="outline" className="font-mono">
                      {item.name}
                    </Badge>
                  </div>
                  {item.description && (
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  )}
                  {item.registryDependencies && item.registryDependencies.length > 0 && (
                    <p className="mt-3 font-mono text-xs text-muted-foreground">
                      + {item.registryDependencies.join(", ")}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </div>
        ))
      )}
    </section>
  );
}
