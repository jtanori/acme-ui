"use client";

import * as React from "react";
import { Bell, LogOut, Menu, Search, Settings, User } from "lucide-react";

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

export type AppHeaderCrumb = { label: string; href?: string };

type AppHeaderBlockProps = {
  breadcrumbs?: AppHeaderCrumb[];
  user?: { name: string; email?: string; initials?: string };
  notifications?: number;
  onOpenSidebar?: () => void;
  onOpenSearch?: () => void;
  searchLabel?: string;
  shortcutLabel?: string;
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
  notifications = 2,
  onOpenSidebar,
  onOpenSearch,
  searchLabel = "Buscar",
  shortcutLabel = "⌘K",
}: AppHeaderBlockProps) {
  return (
    <header
      data-slot="app-header"
      className="sticky top-0 z-(--z-header) flex h-14 w-full items-center gap-3 border-b border-border/80 bg-background/80 px-4 backdrop-blur-md"
    >
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label="Abrir navegación"
        onClick={onOpenSidebar}
      >
        <Menu aria-hidden="true" className="size-4" />
      </Button>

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

      <div className="ml-auto flex items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          onClick={onOpenSearch}
          className="hidden gap-2 text-muted-foreground sm:inline-flex"
        >
          <Search aria-hidden="true" className="size-4" />
          <span>{searchLabel}</span>
          <KbdGroup>
            <Kbd>{shortcutLabel}</Kbd>
          </KbdGroup>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="sm:hidden"
          aria-label="Buscar"
          onClick={onOpenSearch}
        >
          <Search aria-hidden="true" className="size-4" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative" aria-label="Notificaciones">
              <Bell aria-hidden="true" className="size-4" />
              {notifications > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -right-1 -top-1 size-4 justify-center rounded-full p-0 text-xs"
                >
                  {notifications}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel>Tienes {notifications} avisos</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Factura #0042 emitida</DropdownMenuItem>
            <DropdownMenuItem>Permiso de Bruno actualizado</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full" aria-label={`Cuenta de ${user.name}`}>
              <Avatar className="size-7">
                <AvatarFallback className="text-xs">{user.initials ?? user.name.slice(0, 1)}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <span className="block text-sm font-medium">{user.name}</span>
              {user.email && (
                <span className="block text-xs font-normal text-muted-foreground">{user.email}</span>
              )}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <User aria-hidden="true" className="size-4" />
              Perfil
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings aria-hidden="true" className="size-4" />
              Preferencias
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <LogOut aria-hidden="true" className="size-4" />
              Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
