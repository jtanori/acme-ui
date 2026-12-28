"use client";

import * as React from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { SiteHeader, type ShellMessages } from "./site-header";

type ShellLayoutProps = {
  children: React.ReactNode;
  sidebarProps?: React.ComponentProps<typeof AppSidebar>;
  headerProps?: React.ComponentProps<typeof SiteHeader>;
  /** Ruta activa para el sidebar (la provee el consumidor/adaptador). */
  activePath?: string;
  /** Ruta actual para breadcrumbs por defecto del header. */
  pathname?: string;
  /** Componente de enlace del consumidor; se reenvía a sidebar y header. */
  linkComponent?: React.ElementType;
  /** Initial sidebar state for uncontrolled `SidebarProvider` (default: open). */
  defaultOpen?: boolean;
  /** Controlled desktop sidebar state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Controlled mobile drawer state. */
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
  /** Mensajes del shell (se reenvían a header/sidebar). */
  messages?: Partial<ShellMessages>;
  /** Root layout classes (default: full-viewport app shell). */
  className?: string;
};

export function ShellLayout({
  children,
  sidebarProps,
  headerProps,
  activePath,
  pathname,
  linkComponent,
  defaultOpen,
  open,
  onOpenChange,
  mobileOpen,
  onMobileOpenChange,
  messages,
  className,
}: ShellLayoutProps) {
  const headerMessages = { ...messages, ...headerProps?.messages };
  const sidebarMessages = { ...messages, ...sidebarProps?.messages };
  return (
    <SidebarProvider
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
      mobileOpen={mobileOpen}
      onMobileOpenChange={onMobileOpenChange}
    >
      <div className={className ?? "flex h-svh w-full overflow-hidden"}>
        <AppSidebar
          activePath={activePath}
          linkComponent={linkComponent}
          {...sidebarProps}
          messages={sidebarMessages}
        />
        <SidebarInset>
          <SiteHeader
            pathname={pathname}
            linkComponent={linkComponent}
            {...headerProps}
            messages={headerMessages}
          />
          <main className="flex min-w-0 flex-1 flex-col overflow-auto">{children}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

export default ShellLayout;
