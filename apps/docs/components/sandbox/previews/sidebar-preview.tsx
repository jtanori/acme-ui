"use client";

import * as React from "react";
import { Bell, Search, Users } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuCollapsible,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import { SandboxPortalContext } from "../sandbox-portal";
import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;
const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

export function SidebarPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  const portalContainer = React.useContext(SandboxPortalContext);
  return ((props: SandboxProps, update: SandboxUpdate) => {
    const open = asBoolean(props, "open");
    // Two layout facts drive this composition, both verified in the browser:
    // 1. `Sidebar` is `position: fixed` on desktop, so the box needs
    //    `contain: layout` to act as its containing block — otherwise it escapes
    //    and covers the docs chrome.
    // 2. `SidebarProvider` renders context only (no wrapper element), so a
    //    `SidebarInset` sibling stacks *below* the rail and never shows inside a
    //    preview box. The preview therefore demonstrates the rail itself, with
    //    the documented toggle placed in `SidebarHeader`. `SidebarInset` belongs
    //    to full-page layouts.
    // 3. Collapsed mode shrinks the rail but never hides label text, so the label
    //    spans carry `group-data-[state=collapsed]:hidden` — the pattern consumers
    //    need, and it is mirrored in the generated code.
    return (
      <div
        className="relative h-64 w-72 max-w-full overflow-hidden rounded-xl border border-border"
        style={{ contain: "layout" }}
      >
        <SidebarProvider open={open} onOpenChange={(next) => update("open", next)}>
          {/* En móvil el drawer arranca cerrado y su trigger vive dentro del panel,
              así que el preview necesita un abridor fuera: sin él el demo quedaría
              muerto por debajo de 768px (#143). */}
          <SidebarTrigger className="absolute top-2 right-2 z-(--z-sticky) md:hidden" />
          <Sidebar>
            <SidebarHeader className="flex-row items-center gap-2">
              <div className="size-5 shrink-0 rounded-md bg-primary" />
              <span className="text-sm font-semibold group-data-[state=collapsed]:hidden">
                {asString(props, "brand", "Acme")}
              </span>
              <SidebarTrigger className="ml-auto" />
            </SidebarHeader>
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>General</SidebarGroupLabel>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive tooltip="Panel">
                      <Search aria-hidden="true" className="size-4" />
                      <span className="group-data-[state=collapsed]:hidden">Panel</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Notificaciones">
                      <Bell aria-hidden="true" className="size-4" />
                      <span className="group-data-[state=collapsed]:hidden">Notificaciones</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuCollapsible
                    label="Proyectos"
                    icon={<Users aria-hidden="true" className="size-4" />}
                    tooltip="Proyectos"
                    isActive
                    defaultOpen
                    flyoutContainer={portalContainer}
                  >
                    <SidebarMenuSub>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton href="#resumen" isActive aria-current="page">
                          Resumen
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton href="#tareas">Tareas</SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton href="#archivo">Archivo</SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </SidebarMenuCollapsible>
                </SidebarMenu>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
        </SidebarProvider>
      </div>
    );
  })(props, update);
}
