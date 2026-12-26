"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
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

/**
 * Block docs live at `/docs/blocks/<name>/docs`, while `/docs/blocks/<name>` is
 * the standalone preview of the same block. Both belong to the same sidebar
 * entry, so the `/docs` suffix must not break active state or group expansion.
 */
function itemMatchesPath(currentPath: string, href: string): boolean {
  if (currentPath === href || currentPath.startsWith(`${href}/`)) return true;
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

function storageKey(groupKey: string): string {
  return `acme-sidebar-${groupKey}`;
}

const SIDEBAR_CHANGE_EVENT = "acme-sidebar-change";

interface SidebarChangeDetail {
  key: string;
  open: boolean;
}

function broadcastGroupChange(key: string, open: boolean): void {
  try {
    window.dispatchEvent(
      new CustomEvent<SidebarChangeDetail>(SIDEBAR_CHANGE_EVENT, {
        detail: { key, open },
      })
    );
  } catch {
    /* CustomEvent unavailable */
  }
}

function readStoredGroup(groupKey: string): boolean | null {
  try {
    const value = window.localStorage.getItem(storageKey(groupKey));
    if (value === "true") return true;
    if (value === "false") return false;
    return null;
  } catch {
    return null;
  }
}

function writeStoredGroup(groupKey: string, open: boolean): void {
  try {
    window.localStorage.setItem(storageKey(groupKey), String(open));
  } catch {
    /* localStorage unavailable (private mode / SSR) */
  }
}

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const currentPath = normalizePath(pathname);
  const hydrated = React.useRef(false);
  const instanceId = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>(() => {
    const active = activeGroupKeys(pathname);
    const initial: Record<string, boolean> = {};
    for (const group of groups) {
      initial[group.key] = active.has(group.key);
    }
    return initial;
  });

  React.useEffect(() => {
    const active = activeGroupKeys(pathname);
    const next: Record<string, boolean> = {};
    for (const group of groups) {
      const stored = readStoredGroup(group.key);
      next[group.key] = active.has(group.key) ? true : (stored ?? false);
    }
    setOpenGroups(next);
    hydrated.current = true;
    // Only hydrate from localStorage once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (!hydrated.current) return;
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

  React.useEffect(() => {
    const onSidebarChange = (event: Event) => {
      const detail = (event as CustomEvent<SidebarChangeDetail>).detail;
      if (!detail) return;
      setOpenGroups((previous) => ({ ...previous, [detail.key]: detail.open }));
    };
    window.addEventListener(SIDEBAR_CHANGE_EVENT, onSidebarChange);
    return () => window.removeEventListener(SIDEBAR_CHANGE_EVENT, onSidebarChange);
  }, []);

  const toggleGroup = (groupKey: string) => {
    const index = groups.findIndex((group) => group.key === groupKey);
    const willOpen = !openGroups[groupKey];
    const next = { ...openGroups };
    const changed: Array<{ key: string; open: boolean }> = [];

    if (willOpen) {
      // A long group opened near the bottom pushes its own items below the
      // fold. Closing the groups above it keeps the opened list as close to
      // the top edge of the rail as possible.
      for (let i = 0; i < index; i += 1) {
        const aboveKey = groups[i]?.key;
        if (aboveKey && next[aboveKey]) {
          next[aboveKey] = false;
          changed.push({ key: aboveKey, open: false });
        }
      }
    }
    next[groupKey] = willOpen;
    changed.push({ key: groupKey, open: willOpen });
    setOpenGroups(next);

    // Both of these touch the outside world — localStorage and a window event
    // that re-enters this component through its own listener. Running them
    // inside the state updater means a setState during render, which React
    // warns about and can drop, leaving the group visually unopened even
    // though the handler ran.
    for (const entry of changed) {
      writeStoredGroup(entry.key, entry.open);
      broadcastGroupChange(entry.key, entry.open);
    }

    if (willOpen) {
      // Pull the toggle itself into view when it sits below the current fold.
      requestAnimationFrame(() => {
        const target = document.querySelector(
          `[data-sidebar-group-toggle="${groupKey}"]`
        );
        if (target && typeof target.scrollIntoView === "function") {
          target.scrollIntoView({ block: "nearest" });
        }
      });
    }
  };

  return (
    <nav aria-label="Navegación de documentación" className="flex flex-col gap-3">
      {groups.map((group) => {
        const open = Boolean(openGroups[group.key]);
        const listId = `sidebar-group-${instanceId}-${group.key}`;
        return (
          <div key={group.key} data-sidebar-group={group.key} data-state={open ? "open" : "closed"} className="flex flex-col">
            <button
              type="button"
              data-sidebar-group-toggle={group.key}
              onClick={() => toggleGroup(group.key)}
              aria-expanded={open}
              aria-controls={listId}
              className="flex min-h-8 w-full cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1 text-left transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <ChevronRight
                aria-hidden="true"
                data-sidebar-chevron="true"
                className={`pointer-events-none size-4 shrink-0 text-muted-foreground transition-transform ${
                  open ? "rotate-90" : ""
                }`}
              />
              <span className="pointer-events-none min-w-0 flex-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {group.label}
              </span>
              <span className="pointer-events-none rounded-md bg-muted px-2 py-1 font-mono text-xs text-muted-foreground">
                {group.items.length}
              </span>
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
                      className={
                        active
                          ? "flex min-h-8 items-center rounded-md bg-primary/10 px-2 py-1 text-sm font-semibold leading-5 text-primary"
                          : "flex min-h-8 items-center rounded-md px-2 py-1 text-sm leading-5 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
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
      })}
    </nav>
  );
}
