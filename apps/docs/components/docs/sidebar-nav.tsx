"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import catalogData from "@/lib/generated/catalog.json";

interface CatalogItem {
  name: string;
  title: string;
  href: string;
}

interface CatalogSection {
  id: string;
  label: string;
  group: string;
  count: number;
  items: CatalogItem[];
}

const catalog = catalogData as { sections: CatalogSection[]; ecosystem?: CatalogItem[] };
const ecosystemItems = catalog.ecosystem ?? [];

function NavGroup({
  label,
  count,
  items,
  pathname,
  onNavigate,
}: {
  label: string;
  count: number;
  items: CatalogItem[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2 px-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
          {count}
        </span>
      </div>
      <ul className="flex flex-col gap-0.5">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "flex items-center rounded-md bg-primary/10 px-2 py-1.5 text-sm font-semibold text-primary"
                    : "flex items-center rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                }
              >
                {item.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Navegación de documentación" className="flex flex-col gap-5">
      {catalog.sections.map((section) => (
        <NavGroup
          key={section.id}
          label={section.label}
          count={section.count}
          items={section.items}
          pathname={pathname}
          onNavigate={onNavigate}
        />
      ))}
      {ecosystemItems.length > 0 && (
        <NavGroup
          label="Ecosistema"
          count={ecosystemItems.length}
          items={ecosystemItems}
          pathname={pathname}
          onNavigate={onNavigate}
        />
      )}
    </nav>
  );
}
