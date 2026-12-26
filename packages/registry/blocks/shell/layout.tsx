"use client";

import * as React from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { SiteHeader } from "./site-header";

type ShellLayoutProps = {
  children: React.ReactNode;
  sidebarProps?: React.ComponentProps<typeof AppSidebar>;
  headerProps?: React.ComponentProps<typeof SiteHeader>;
};

export function ShellLayout({ children, sidebarProps, headerProps }: ShellLayoutProps) {
  return (
    <SidebarProvider>
      <div className="flex h-svh w-full overflow-hidden">
        <AppSidebar {...sidebarProps} />
        <SidebarInset>
          <SiteHeader {...headerProps} />
          <main className="flex-1 overflow-auto">{children}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

export default ShellLayout;
