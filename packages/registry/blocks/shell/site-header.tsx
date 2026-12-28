"use client";

import * as React from "react";
import {
  SidebarTrigger,
  defaultSidebarMessages,
  type SidebarMessages,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { KbdGroup, Kbd } from "@/components/ui/kbd";
import { Search } from "lucide-react";

export type ShellMessages = SidebarMessages & {
  homeCrumb: string;
  searchLabel: string;
  account: string;
};

export const defaultShellMessages: ShellMessages = {
  ...defaultSidebarMessages,
  homeCrumb: "Inicio",
  searchLabel: "Buscar…",
  account: "Cuenta de {name}",
};

export function resolveShellMessages(messages?: Partial<ShellMessages>): ShellMessages {
  return { ...defaultShellMessages, ...messages };
}

export type ShellCrumb = {
  label: string;
  href?: string;
};

type SiteHeaderProps = {
  breadcrumbs?: ShellCrumb[];
  /** Ruta actual provista por el consumidor; se usa solo si no se pasan `breadcrumbs`. */
  pathname?: string;
  linkComponent?: React.ElementType;
  searchLabel?: string;
  onSearchClick?: () => void;
  actions?: React.ReactNode;
  messages?: Partial<ShellMessages>;
};

function defaultCrumbs(pathname: string, homeLabel: string): ShellCrumb[] {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return [{ label: homeLabel }];
  const last = (segments[segments.length - 1] ?? "").replace(/-/g, " ");
  return [
    { label: homeLabel, href: "/" },
    { label: last.charAt(0).toUpperCase() + last.slice(1) },
  ];
}

export function SiteHeader({
  breadcrumbs,
  pathname = "",
  linkComponent,
  searchLabel,
  onSearchClick,
  actions,
  messages,
}: SiteHeaderProps = {}) {
  const Link = linkComponent ?? "a";
  const t = resolveShellMessages(messages);
  const resolvedSearchLabel = searchLabel ?? t.searchLabel;
  const crumbs = breadcrumbs ?? defaultCrumbs(pathname, t.homeCrumb);
  return (
    <header className="sticky top-0 z-(--z-header) flex h-14 shrink-0 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-sm">
      <SidebarTrigger messages={messages} />
      <Separator orientation="vertical" className="h-4" />
      <Breadcrumb>
        <BreadcrumbList>
          {crumbs.map((crumb, index) => {
            const isLast = index === crumbs.length - 1;
            return (
              <React.Fragment key={`${crumb.label}-${index}`}>
                {index > 0 && <BreadcrumbSeparator />}
                <BreadcrumbItem>
                  {isLast || !crumb.href ? (
                    <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link href={crumb.href}>{crumb.label}</Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </React.Fragment>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>
      <div className="ml-auto flex items-center gap-2">
        {onSearchClick ? (
          <Button
            variant="outline"
            size="sm"
            onClick={onSearchClick}
            className="w-52 justify-between font-normal text-muted-foreground"
          >
            <span className="flex items-center gap-2">
              <Search className="size-4" />
              {resolvedSearchLabel}
            </span>
            <KbdGroup>
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
            </KbdGroup>
          </Button>
        ) : null}
        {actions}
      </div>
    </header>
  );
}
