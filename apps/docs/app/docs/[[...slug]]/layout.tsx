import { connection } from "next/server";
import { BlockShell } from "@/components/docs/block-shell";
import { HeadingCopyEnhancer } from "@/components/docs/heading-copy-enhancer";
import { ScrollReset } from "@/components/docs/scroll-reset";
import { MobileTableOfContents, TableOfContents } from "@/components/docs/table-of-contents";
import { SidebarNav } from "@/components/docs/sidebar-nav";
import { TopNavBar } from "@/components/docs/top-nav";
import { getServerRegistryUrl } from "@/lib/config";
import { getDocHeadings } from "@/lib/docs-content";
import { getBlockDetailHeadings, getComponentDetailHeadings, getKitchenSinkHeadings } from "@/lib/docs-sections";

export default async function DocsSlugLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug: resolvedSlug } = await params;
  const slug = resolvedSlug ?? [];
  // Embed route (block preview iframe): no docs chrome at all.
  const isBlockEmbed = slug[0] === "blocks" && slug.length === 3 && slug[2] === "embed";
  if (isBlockEmbed) {
    return <>{children}</>;
  }

  const blockName = slug[0] === "blocks" && slug.length === 2 ? slug[1] : undefined;

  if (blockName) {
    await connection();
    return (
      <BlockShell block={blockName} registryUrl={getServerRegistryUrl()}>
        {children}
      </BlockShell>
    );
  }

  const componentName = slug[0] === "components" && slug.length === 2 ? slug[1] : undefined;
  const kitchenSinkName = slug[0] === "kitchen-sink" && slug.length === 2 ? slug[1] : undefined;
  // Block contract pages wrap the block's own MDX, so their TOC is the demo,
  // the prose headings and the contract tables — not those of `/blocks/<n>/docs`.
  const blockContractName =
    slug[0] === "blocks" && slug.length === 3 && slug[2] === "docs" ? slug[1] : undefined;
  const isInteractivePage =
    slug[0] === "components" || slug[0] === "blocks" || slug[0] === "kitchen-sink";
  const headings = componentName
    ? getComponentDetailHeadings()
    : kitchenSinkName
      ? getKitchenSinkHeadings(kitchenSinkName)
      : blockContractName
        ? getBlockDetailHeadings(getDocHeadings(["blocks", blockContractName]))
        : isInteractivePage
          ? []
          : getDocHeadings(slug);

  return (
    <div className="flex h-svh w-full flex-col overflow-hidden bg-background text-foreground">
      <TopNavBar />
      <HeadingCopyEnhancer />
      <ScrollReset />
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <aside aria-label="Navegación de la documentación" className="hidden w-64 shrink-0 flex-col border-r border-border bg-sidebar text-sidebar-foreground md:flex">
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3">
            <SidebarNav />
          </div>
        </aside>
        <main data-docs-scroll className="min-w-0 flex-1 overflow-y-auto">
          {headings.length > 0 ? (
            <div className="flex w-full items-start gap-8 p-6 md:p-8">
              <div className="min-w-0 flex-1">
                <MobileTableOfContents headings={headings} />
                {children}
              </div>
              <aside aria-label="Índice de la página" className="sticky top-8 hidden w-56 shrink-0 self-start xl:block">
                <div className="max-h-svh overflow-y-auto pb-8">
                  <TableOfContents headings={headings} />
                </div>
              </aside>
            </div>
          ) : (
            <div className="w-full p-6 md:p-8">{children}</div>
          )}
        </main>
      </div>
    </div>
  );
}
