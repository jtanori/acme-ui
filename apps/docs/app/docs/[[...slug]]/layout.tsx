import { BlockShell } from "@/components/docs/block-shell";
import { SidebarNav } from "@/components/docs/sidebar-nav";
import { TopNavBar } from "@/components/docs/top-nav";

export default async function DocsSlugLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const blockName = slug?.[0] === "blocks" && slug.length === 2 ? slug[1] : undefined;

  if (blockName) {
    return <BlockShell block={blockName}>{children}</BlockShell>;
  }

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
