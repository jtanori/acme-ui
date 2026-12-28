"use client";

import * as React from "react";
import { Bell, Menu, Search } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { cn, formatMessage } from "@/lib/utils";

export type AppHeaderCrumb = { label: string; href?: string };

export type AppHeaderMenuItem =
  | {
      label: string;
      icon?: React.ReactNode;
      onSelect?: () => void;
      href?: string;
    }
  | "separator";

export type AppHeaderNotifications =
  | number
  | {
      count?: number;
      content: React.ReactNode;
      label?: string;
    };

export type HeaderMessages = {
  openNavigation: string;
  search: string;
  notifications: string;
  notificationsWithCount: string;
  account: string;
};

export const defaultHeaderMessages: HeaderMessages = {
  openNavigation: "Abrir navegación",
  search: "Buscar",
  notifications: "Notificaciones",
  notificationsWithCount: "{label} ({count})",
  account: "Cuenta de {name}",
};

type AppHeaderBlockProps = {
  breadcrumbs?: AppHeaderCrumb[];
  user?: { name: string; email?: string; initials?: string };
  /** Número > 0 = indicador no interactivo; objeto = menú con contenido del consumidor. */
  notifications?: AppHeaderNotifications;
  /** Acciones del menú de cuenta; sin items el avatar no se vuelve un menú vacío. */
  userMenuItems?: AppHeaderMenuItem[];
  onOpenSidebar?: () => void;
  onOpenSearch?: () => void;
  searchLabel?: string;
  shortcutLabel?: string;
  messages?: Partial<HeaderMessages>;
  className?: string;
};

/**
 * Chrome de una app autenticada: disparador del sidebar en móvil, migas, buscador
 * y menú de cuenta. Sticky con `z-(--z-header)` (R29) y **por debajo** de overlays
 * y modales (R15). No es un navbar de marketing (block `navbar`) ni el encabezado
 * de una página (`PageHeader` del componente `page`): este vive en el layout de la
 * app y aparece una sola vez.
 */
export function AppHeaderBlock({
  breadcrumbs = [{ label: "Inicio", href: "#" }, { label: "Proyectos" }],
  user = { name: "Ana Ruiz", email: "ana@empresa.com", initials: "AR" },
  notifications,
  userMenuItems,
  onOpenSidebar,
  onOpenSearch,
  searchLabel,
  shortcutLabel = "⌘K",
  messages,
  className,
}: AppHeaderBlockProps) {
  const t = { ...defaultHeaderMessages, ...messages };
  const resolvedSearchLabel = searchLabel ?? t.search;
  const accountLabel = (name: string) => formatMessage(t.account, { name });
  const notificationCount =
    typeof notifications === "number" ? notifications : notifications?.count;
  const notificationContent =
    typeof notifications === "object" && notifications !== null
      ? notifications.content
      : null;
  const notificationLabel =
    typeof notifications === "object" && notifications !== null
      ? notifications.label ?? t.notifications
      : t.notifications;
  const notificationAriaLabel =
    notificationCount && notificationCount > 0
      ? formatMessage(t.notificationsWithCount, {
          label: notificationLabel,
          count: notificationCount,
        })
      : notificationLabel;
  const menuItems =
    userMenuItems?.filter((item) => item === "separator" || item.label.trim().length > 0) ?? [];
  const hasAccountMenu = menuItems.some((item) => item !== "separator");

  return (
    <header
      data-slot="app-header"
      className={cn(
        "sticky top-0 z-(--z-header) flex h-14 w-full items-center gap-3 border-b border-border/80 bg-background/80 px-4 backdrop-blur-md",
        className
      )}
    >
      {onOpenSidebar ? (
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label={t.openNavigation}
          onClick={onOpenSidebar}
        >
          <Menu aria-hidden="true" className="size-4" />
        </Button>
      ) : null}

      <Breadcrumb>
        <BreadcrumbList>
          {breadcrumbs.map((crumb, index) => {
            const isLast = index === breadcrumbs.length - 1;
            return (
              <React.Fragment key={crumb.label}>
                <BreadcrumbItem>
                  {isLast ? (
                    <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink href={crumb.href ?? "#"}>{crumb.label}</BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {!isLast && <BreadcrumbSeparator />}
              </React.Fragment>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="ml-auto flex items-center gap-2">
        {onOpenSearch ? (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenSearch}
              className="hidden gap-2 text-muted-foreground sm:inline-flex"
            >
              <Search aria-hidden="true" className="size-4" />
              <span>{resolvedSearchLabel}</span>
              <KbdGroup>
                <Kbd>{shortcutLabel}</Kbd>
              </KbdGroup>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="sm:hidden"
              aria-label={t.search}
              onClick={onOpenSearch}
            >
              <Search aria-hidden="true" className="size-4" />
            </Button>
          </>
        ) : null}

        {typeof notifications === "number" ? (
          notifications > 0 ? (
            <span
              role="status"
              aria-label={notificationAriaLabel}
              className="relative inline-flex size-9 items-center justify-center text-muted-foreground"
            >
              <Bell aria-hidden="true" className="size-4" />
              <Badge
                aria-hidden="true"
                variant="destructive"
                className="absolute -right-1 -top-1 size-4 justify-center rounded-full p-0 text-xs"
              >
                {notifications}
              </Badge>
            </span>
          ) : null
        ) : notificationContent ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative"
                aria-label={notificationAriaLabel}
              >
                <Bell aria-hidden="true" className="size-4" />
                {notificationCount && notificationCount > 0 ? (
                  <Badge
                    aria-hidden="true"
                    variant="destructive"
                    className="absolute -right-1 -top-1 size-4 justify-center rounded-full p-0 text-xs"
                  >
                    {notificationCount}
                  </Badge>
                ) : null}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel>{notificationLabel}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {notificationContent}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}

        {hasAccountMenu ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full"
                aria-label={accountLabel(user.name)}
              >
                <Avatar className="size-7">
                  <AvatarFallback className="text-xs">
                    {user.initials ?? user.name.slice(0, 1)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <span className="block text-sm font-medium">{user.name}</span>
                {user.email ? (
                  <span className="block text-xs font-normal text-muted-foreground">
                    {user.email}
                  </span>
                ) : null}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {menuItems.map((item, index) =>
                item === "separator" ? (
                  <DropdownMenuSeparator key={`separator-${index}`} />
                ) : item.href ? (
                  <DropdownMenuItem key={item.label} asChild onSelect={item.onSelect}>
                    <a href={item.href}>
                      {item.icon}
                      {item.label}
                    </a>
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem key={item.label} onSelect={item.onSelect}>
                    {item.icon}
                    {item.label}
                  </DropdownMenuItem>
                )
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <span
            role="img"
            aria-label={accountLabel(user.name)}
            className="inline-flex size-9 items-center justify-center rounded-full text-muted-foreground"
          >
            <Avatar className="size-7">
              <AvatarFallback className="text-xs">
                {user.initials ?? user.name.slice(0, 1)}
              </AvatarFallback>
            </Avatar>
          </span>
        )}
      </div>
    </header>
  );
}
