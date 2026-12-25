import { notFound } from "next/navigation";
import Link from "next/link";
import { readdirSync, statSync } from "fs";
import { join } from "path";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { PageEnhancements } from "@/components/docs/page-enhancements";
import { BlockDemoContent } from "@/components/block-demos";
import { EmbedThemeSync } from "@/components/docs/block-shell";
import { canonicalizeRegistryUrls } from "@/lib/config";
import {
  CONTENT_DIR,
  readDocFile,
  renderMarkdownWithAnchors,
  stripLeadingHeadingAndDescription,
} from "@/lib/docs-content";
import catalogData from "@/lib/generated/catalog.json";

interface CatalogSection {
  id: string;
  label: string;
  group: string;
  items: Array<{ name: string; title: string; href: string }>;
}

const catalog = catalogData as { sections: CatalogSection[] };

export const dynamicParams = true;

export default async function DocPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug ?? [];
  const slugPath = slug.length > 0 ? slug.join("/") : "index";

  const isBlockEmbed = slug[0] === "blocks" && slug.length === 3 && slug[2] === "embed";
  if (isBlockEmbed) {
    const blockName = slug[1];
    const blockSection = catalog.sections.find((section) => section.group === "blocks");
    const blockItem = blockSection?.items.find((item) => item.name === blockName);
    if (!blockName || !blockItem) return notFound();
    return (
      <>
        <EmbedThemeSync />
        <BlockDemoContent name={blockName} />
      </>
    );
  }

  const isBlockFullScreen = slug[0] === "blocks" && slug.length === 2;
  if (isBlockFullScreen) {
    const blockName = slug[1];
    const blockSection = catalog.sections.find((section) => section.group === "blocks");
    const blockItem = blockSection?.items.find((item) => item.name === blockName);
    if (!blockName || !blockItem) return notFound();
    return <BlockDemoContent name={blockName} />;
  }

  const isBlockContract =
    slug[0] === "blocks" && slug.length === 3 && slug[2] === "docs";
  const contentSlugPath = isBlockContract ? `blocks/${slug[1]}` : slugPath;
  const doc = readDocFile(contentSlugPath);
  if (!doc) return notFound();

  const { frontMatter, content } = doc;
  const title =
    frontMatter && typeof frontMatter.title === "string"
      ? frontMatter.title
      : "Untitled";
  const description =
    frontMatter && typeof frontMatter.description === "string"
      ? frontMatter.description
      : undefined;

  const isComponent = slug[0] === "components" && slug.length > 1;
  const isBlock = isBlockContract;
  const isKitchenSink = slug[0] === "kitchen-sink" && slug.length > 1;
  const body = isComponent || isBlock || isKitchenSink
    ? null
    : renderMarkdownWithAnchors(
        canonicalizeRegistryUrls(stripLeadingHeadingAndDescription(content, description))
      );
  const componentSection = isComponent
    ? catalog.sections.find((section) =>
        section.items.some((item) => item.name === slug[1])
      )
    : undefined;

  return (
    <article className="prose prose-sm md:prose-base lg:prose-lg max-w-none">
      {(isComponent || isBlock) && (
        <Breadcrumb className="mb-4">
          <BreadcrumbList>
            {isComponent ? (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href="/docs/components">Componentes</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                {componentSection && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <span className="text-muted-foreground">{componentSection.label}</span>
                    </BreadcrumbItem>
                  </>
                )}
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{title}</BreadcrumbPage>
                </BreadcrumbItem>
              </>
            ) : (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href="/docs/blocks">Bloques</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={`/docs/blocks/${slug[1]}`}>{title}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Docs</BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>
      )}
      <header className="mb-6 border-b border-border pb-4">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="mt-2 text-muted-foreground">{description}</p>
        )}
      </header>
      {isComponent || isBlock ? (
        <PageEnhancements slug={contentSlugPath} />
      ) : isKitchenSink ? (
        <PageEnhancements slug={slugPath} />
      ) : (
        <>
          <div className="markdown-body" dangerouslySetInnerHTML={{ __html: body ?? "" }} />
          <PageEnhancements slug={slugPath} />
        </>
      )}
    </article>
  );
}

export async function generateStaticParams() {
  const files: string[] = [];
  function walk(dir: string, prefix: string = "") {
    let entries: string[];
    try {
      entries = readdirSync(dir);
    } catch {
      return;
    }
    for (const entry of entries) {
      const fullPath = join(dir, entry);
      let stat;
      try {
        stat = statSync(fullPath);
      } catch {
        continue;
      }
      if (stat.isDirectory()) {
        walk(fullPath, `${prefix}${entry}/`);
      } else if (entry.endsWith(".mdx") || entry.endsWith(".md")) {
        files.push(`${prefix}${entry.replace(/\.(mdx|md)$/, "")}`);
      }
    }
  }
  walk(CONTENT_DIR);
  const blockDocRoutes = files
    .filter((s) => s.startsWith("blocks/") && s.split("/").length === 2)
    .map((s) => ({ slug: [...s.split("/"), "docs"] }));
  return [
    { slug: [] as string[] },
    ...files
      .filter((s) => s !== "index")
      .map((slug) => ({ slug: slug.split("/") })),
    ...blockDocRoutes,
  ];
}
