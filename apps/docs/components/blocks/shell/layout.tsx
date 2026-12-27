"use client";

import * as React from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { SiteHeader } from "./site-header";

type ShellLayoutProps = {
  children: React.ReactNode;
  sidebarProps?: React.ComponentProps<typeof AppSidebar>;
  headerProps?: React.ComponentProps<typeof SiteHeader>;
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
        <AppSidebar {...sidebarProps} />
        <SidebarInset>
          <SiteHeader {...headerProps} />
          <main className="flex min-w-0 flex-1 flex-col overflow-auto">{children}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

export default ShellLayout;
