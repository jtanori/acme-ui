import { TopNavBar } from "@/components/docs/top-nav";
import { SidebarNav } from "@/components/docs/sidebar-nav";

export const metadata = {
  title: "Documentación · ACME-UI",
};

export default function DocsPageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-svh w-full flex-col overflow-hidden bg-background text-foreground">
      <TopNavBar />
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-sidebar text-sidebar-foreground md:flex">
          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            <SidebarNav />
          </div>
        </aside>
        <main className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-3xl p-6 md:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
