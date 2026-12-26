"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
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

const defaultUserMenuItems: ShellUserMenuEntry[] = [
  { type: "item", label: "Ajustes" },
  { type: "separator" },
  { type: "item", label: "Cerrar sesión" },
];

type AppSidebarProps = {
  brand?: React.ReactNode;
  groups?: ShellNavGroup[];
  user?: ShellUser;
  userMenuItems?: ShellUserMenuEntry[];
};

export function AppSidebar({
  brand,
  groups = defaultGroups,
  user = defaultUser,
  userMenuItems = defaultUserMenuItems,
}: AppSidebarProps = {}) {
  const pathname = usePathname();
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
                    isActive={pathname.startsWith(item.url)}
                    tooltip={item.title}
                  >
                    <a href={item.url} className="flex items-center gap-2">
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
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="h-auto w-full justify-start gap-2 px-2 py-1.5 group-data-[state=collapsed]:justify-center"
            >
              <Avatar className="size-8">
                <AvatarFallback>{user.initials}</AvatarFallback>
              </Avatar>
              <span className="grid flex-1 text-left text-sm leading-tight group-data-[state=collapsed]:hidden">
                <span className="truncate font-medium">{user.name}</span>
                {user.email && (
                  <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                )}
              </span>
              <ChevronsUpDown className="ml-auto size-4 shrink-0 group-data-[state=collapsed]:hidden" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-48">
            {userMenuItems.map((entry, index) =>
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
      </SidebarFooter>
    </Sidebar>
  );
}
