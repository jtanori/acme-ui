"use client";

import * as React from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { SiteHeader } from "./site-header";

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
  className,
}: ShellLayoutProps) {
  return (
    <SidebarProvider
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
      mobileOpen={mobileOpen}
      onMobileOpenChange={onMobileOpenChange}
    >
      <div className={className ?? "flex h-svh w-full overflow-hidden"}>
        <AppSidebar activePath={activePath} linkComponent={linkComponent} {...sidebarProps} />
        <SidebarInset>
          <SiteHeader pathname={pathname} linkComponent={linkComponent} {...headerProps} />
          <main className="flex min-w-0 flex-1 flex-col overflow-auto">{children}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

export default ShellLayout;
