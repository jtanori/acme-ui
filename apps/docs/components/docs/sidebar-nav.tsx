"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ChevronRight,
  FlaskConical,
  FormInput,
  LayoutGrid,
  Layers,
  PanelsTopLeft,
  Rocket,
  SlidersHorizontal,
  Sparkles,
  Table2,
  type LucideIcon,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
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

interface NavGroup {
  key: string;
  label: string;
  items: CatalogItem[];
}

const catalog = catalogData as { sections: CatalogSection[]; ecosystem?: CatalogItem[] };
const ecosystemItems = catalog.ecosystem ?? [];
const groups: NavGroup[] = [
  ...catalog.sections.map((section) => ({
    key: section.id,
    label: section.label,
    items: section.items,
  })),
  ...(ecosystemItems.length > 0
    ? [{ key: "ecosystem", label: "Ecosistema", items: ecosystemItems }]
    : []),
];

const GROUP_ICONS: Record<string, LucideIcon> = {
  "getting-started": Rocket,
  agents: Sparkles,
  foundations: SlidersHorizontal,
  "forms-actions": FormInput,
  "overlays-feedback": PanelsTopLeft,
  "data-navigation": Table2,
  blocks: LayoutGrid,
  "kitchen-sinks": FlaskConical,
  ecosystem: BookOpen,
};

/**
 * Block docs live at `/docs/blocks/<name>/docs`, while `/docs/blocks/<name>`
 * is the standalone preview of the same block. Both belong to the same sidebar
 * entry, so the `/docs` suffix must not break active state.
 */
function itemMatchesPath(currentPath: string, href: string): boolean {
  if (currentPath === href) return true;
  if (href.endsWith("/docs")) {
    return currentPath === href.slice(0, -"/docs".length);
  }
  return false;
}

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.replace(/\/+$/, "");
  }
  return pathname;
}

function activeGroupKeys(pathname: string): Set<string> {
  const normalized = normalizePath(pathname);
  const active = new Set<string>();

  for (const group of groups) {
    if (group.items.some((item) => itemMatchesPath(normalized, item.href))) {
      active.add(group.key);
    }
  }

  if (normalized === "/docs") active.add("getting-started");
  if (normalized === "/docs/components") {
    for (const group of groups) {
      if (group.items.some((item) => item.href.startsWith("/docs/components/"))) {
        active.add(group.key);
      }
    }
  }
  if (normalized === "/docs/blocks") active.add("blocks");
  if (normalized === "/docs/kitchen-sink") active.add("kitchen-sinks");

  return active;
}

function initialOpenGroups(pathname: string): Record<string, boolean> {
  const active = activeGroupKeys(pathname);
  const initial: Record<string, boolean> = {};
  for (const group of groups) {
    initial[group.key] = active.has(group.key);
  }
  return initial;
}

/**
 * Group expansion is deliberately dumb: each header toggles its own list and
 * nothing else. There is no persistence either: no localStorage, no
 * cross-instance event. The rail starts each page load with the group that owns
 * the current route open, and keeps whatever the reader opened while navigating
 * client-side (the layout stays mounted).
 */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const currentPath = normalizePath(pathname);
  const instanceId = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>(() =>
    initialOpenGroups(pathname)
  );
  const activeGroups = activeGroupKeys(pathname);

  // Follow the route: the group owning the page is revealed on arrival. Groups
  // the reader opened by hand are left alone.
  React.useEffect(() => {
    const active = activeGroupKeys(pathname);
    if (active.size === 0) return;
    setOpenGroups((previous) => {
      let changed = false;
      const next = { ...previous };
      for (const key of active) {
        if (!next[key]) {
          next[key] = true;
          changed = true;
        }
      }
      return changed ? next : previous;
    });
  }, [pathname]);

  const toggleGroup = (groupKey: string) => {
    setOpenGroups((previous) => ({ ...previous, [groupKey]: !previous[groupKey] }));
  };

  return (
    <nav aria-label="Navegación de documentación" className="flex flex-col">
      {groups.map((group, groupIndex) => {
        const open = Boolean(openGroups[group.key]);
        const groupActive = activeGroups.has(group.key);
        const listId = `sidebar-group-${instanceId}-${group.key}`;
        const GroupIcon = GROUP_ICONS[group.key] ?? BookOpen;
        return (
          <React.Fragment key={group.key}>
            {groupIndex > 0 ? <Separator className="my-2" /> : null}
            <div
              data-sidebar-group={group.key}
              data-state={open ? "open" : "closed"}
              data-active={groupActive ? "true" : undefined}
              className="flex flex-col"
            >
              <button
                type="button"
                data-sidebar-group-toggle={group.key}
                onClick={() => toggleGroup(group.key)}
                aria-expanded={open}
                aria-controls={listId}
                className="flex min-h-8 w-full cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1 text-left text-muted-foreground transition-colors hover:bg-accent/60 hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <span
                  data-sidebar-group-icon="true"
                  className="pointer-events-none inline-flex shrink-0 items-center justify-center"
                >
                  <GroupIcon aria-hidden="true" className="size-4" />
                </span>
                <span
                  className={`pointer-events-none min-w-0 flex-1 text-xs font-semibold uppercase tracking-wider ${
                    groupActive ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {group.label}
                </span>
                <ChevronRight
                  aria-hidden="true"
                  data-sidebar-chevron="true"
                  className={`pointer-events-none size-4 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none ${
                    open ? "rotate-90" : ""
                  }`}
                />
              </button>
              <ul
                id={listId}
                hidden={!open}
                className={open ? "mt-1 flex flex-col gap-1" : "hidden"}
              >
                {group.items.map((item) => {
                  const active = itemMatchesPath(currentPath, item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        data-active={active ? "true" : undefined}
                        className={
                          active
                            ? "flex min-h-8 items-center rounded-md border border-border border-l-2 border-l-primary bg-card px-2 py-1 text-sm font-medium leading-5 text-foreground shadow-sm"
                            : "flex min-h-8 items-center rounded-md border border-transparent border-l-2 border-l-transparent px-2 py-1 text-sm leading-5 text-muted-foreground transition-colors hover:bg-accent/60 hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                        }
                      >
                        {item.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </React.Fragment>
        );
      })}
    </nav>
  );
}
