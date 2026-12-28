"use client";

import * as React from "react";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatMessage } from "@/lib/utils";
import { resolveShellMessages, type ShellMessages } from "./site-header";
import {
  ChevronsUpDown,
  LayoutDashboard,
  Users,
  FileText,
  type LucideIcon,
} from "lucide-react";

export type ShellNavItem = {
  title: string;
  url: string;
  icon: LucideIcon;
  badge?: string;
};

export type ShellNavGroup = {
  label?: string;
  items: ShellNavItem[];
};

export type ShellUser = {
  name: string;
  email?: string;
  initials: string;
};

export type ShellUserMenuEntry =
  | { type: "item"; label: string; onSelect?: () => void }
  | { type: "separator" };

const defaultGroups: ShellNavGroup[] = [
  {
    label: "General",
    items: [
      { url: "/dashboard", title: "Panel", icon: LayoutDashboard },
      { url: "/users", title: "Usuarios", icon: Users },
      { url: "/documents", title: "Documentos", icon: FileText },
    ],
  },
];

const defaultUser: ShellUser = { name: "Usuario", initials: "AD" };

const defaultUserMenuItems: ShellUserMenuEntry[] = [];

type AppSidebarProps = {
  brand?: React.ReactNode;
  groups?: ShellNavGroup[];
  user?: ShellUser;
  userMenuItems?: ShellUserMenuEntry[];
  /** Ruta activa provista por el consumidor (el bloque no conoce el router). */
  activePath?: string;
  /** Componente de enlace del consumidor (`next/link`, React Router Link, etc.); default `<a>`. */
  linkComponent?: React.ElementType;
  messages?: Partial<ShellMessages>;
};

function isItemActive(activePath: string, url: string): boolean {
  if (!activePath) return false;
  if (url === "/") return activePath === "/";
  return activePath === url || activePath.startsWith(`${url}/`);
}

export function AppSidebar({
  brand,
  groups = defaultGroups,
  user = defaultUser,
  userMenuItems = defaultUserMenuItems,
  activePath = "",
  linkComponent,
  messages,
}: AppSidebarProps = {}) {
  const Link = linkComponent ?? "a";
  const t = resolveShellMessages(messages);
  const hasUserMenu = userMenuItems.some(
    (entry) => entry.type === "item" && typeof entry.onSelect === "function"
  );
  const visibleUserMenuItems = userMenuItems.filter(
    (entry, index, entries) =>
      entry.type === "item"
        ? typeof entry.onSelect === "function"
        : entries.slice(0, index).some((item) => item.type === "item" && typeof item.onSelect === "function") &&
          entries.slice(index + 1).some((item) => item.type === "item" && typeof item.onSelect === "function")
  );
  const identity = (
    <>
      <Avatar className="size-8">
        <AvatarFallback>{user.initials}</AvatarFallback>
      </Avatar>
      <span className="grid flex-1 text-left text-sm leading-tight group-data-[state=collapsed]:hidden">
        <span className="truncate font-medium">{user.name}</span>
        {user.email && (
          <span className="truncate text-xs text-muted-foreground">{user.email}</span>
        )}
      </span>
    </>
  );
  return (
    <Sidebar>
      <SidebarHeader>
        {brand ?? (
          <>
            <div className="size-6 shrink-0 rounded-md bg-primary" />
            <span className="font-semibold group-data-[state=collapsed]:hidden">Acme</span>
          </>
        )}
      </SidebarHeader>
      <SidebarContent>
        {groups.map((group, groupIndex) => (
          <SidebarGroup key={group.label ?? groupIndex}>
            {group.label && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
            <SidebarMenu>
              {group.items.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    asChild
                    isActive={isItemActive(activePath, item.url)}
                    tooltip={item.title}
                  >
                    <Link href={item.url} className="flex items-center gap-2">
                      <item.icon className="size-4" />
                      <span className="group-data-[state=collapsed]:hidden">{item.title}</span>
                      {item.badge && (
                        <Badge
                          variant="default"
                          className="ml-auto rounded-full group-data-[state=collapsed]:hidden"
                        >
                          {item.badge}
                        </Badge>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        {hasUserMenu ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                aria-label={formatMessage(t.account, { name: user.name })}
                className="h-auto w-full justify-start gap-2 px-2 py-2 group-data-[state=collapsed]:justify-center"
              >
                {identity}
                <ChevronsUpDown className="ml-auto size-4 shrink-0 group-data-[state=collapsed]:hidden" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-48">
              {visibleUserMenuItems.map((entry, index) =>
                entry.type === "separator" ? (
                  <DropdownMenuSeparator key={index} />
                ) : (
                  <DropdownMenuItem key={index} onSelect={entry.onSelect}>
                    {entry.label}
                  </DropdownMenuItem>
                )
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <div className="flex items-center gap-2 px-2 py-2 group-data-[state=collapsed]:justify-center">
            {identity}
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
