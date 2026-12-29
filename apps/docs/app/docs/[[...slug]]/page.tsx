import { notFound } from "next/navigation";
import { connection } from "next/server";
import { readdirSync, statSync } from "fs";
import { join } from "path";
import { PageEnhancements } from "@/components/docs/page-enhancements";
import { BlockDemoSection, BlockSpecSections } from "@/components/docs/block-detail-sections";
import { PrevNextNav } from "@/components/docs/prev-next-nav";
import { BlockDemoContent } from "@/components/block-demos";
import { EmbedThemeSync } from "@/components/docs/block-shell";
import { canonicalizeRegistryUrls, getServerRegistryUrl } from "@/lib/config";
import { KITCHEN_SINK_META } from "@/lib/kitchen-sink-meta";
import {
  CONTENT_DIR,
  readDocFile,
  renderMarkdownWithAnchors,
  stripLeadingHeadingAndDescription,
} from "@/lib/docs-content";
import { getPrevNext } from "@/lib/docs-navigation";
import { getContract } from "@/lib/contracts";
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
  if (!isComponent && !isBlock && !isKitchenSink) {
    // Registry URL must resolve at request time (server secret), not build.
    await connection();
  }
  // Block docs keep their contract prose (Instalación, Estructura, Reglas,
  // Checklist); only component pages drop it, because their MDX body is the
  // generated version of the sections rendered below.
  const body = isComponent || isKitchenSink
    ? null
    : renderMarkdownWithAnchors(
        canonicalizeRegistryUrls(
          stripLeadingHeadingAndDescription(content, description),
          getServerRegistryUrl()
        )
      );
  const currentHref = isBlockContract
    ? `/docs/blocks/${slug[1]}/docs`
    : slug.length === 0
      ? "/docs"
      : `/docs/${slugPath}`;
  const { prev, next } = getPrevNext(currentHref);
  const kitchenSinkMeta = isKitchenSink ? KITCHEN_SINK_META[slug[1] ?? ""] : undefined;
  // El contrato se resuelve en el servidor y viaja por props: el catálogo
  // completo pesa ~235 kB y no tiene por qué ir en el bundle del navegador.
  const contract = isComponent
    ? getContract(slug[1] ?? "")
    : isBlock
      ? getContract(slug[1] ?? "")
      : null;

  return (
    <article className="prose prose-sm md:prose-base lg:prose-lg max-w-none">
      {kitchenSinkMeta ? (
        <header className="mb-8 flex flex-wrap items-start justify-between gap-x-4 gap-y-3 border-b border-border pb-4">
          <div className="min-w-0 flex-1">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {kitchenSinkMeta.eyebrow}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">{title}</h1>
            {description && (
              <p className="mt-2 max-w-2xl text-muted-foreground">{description}</p>
            )}
          </div>
          <span className="inline-flex shrink-0 items-center rounded-full border border-border bg-muted/50 px-3 py-1 font-mono text-xs text-muted-foreground">
            {kitchenSinkMeta.countLabel} · {kitchenSinkMeta.version}
          </span>
        </header>
      ) : (
        <header className="mb-6 border-b border-border pb-4">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {description && (
            <p className="mt-2 text-muted-foreground">{description}</p>
          )}
        </header>
      )}
      {isComponent ? (
        <PageEnhancements slug={contentSlugPath} contract={contract} />
      ) : isBlock && slug[1] ? (
        <>
          <BlockDemoSection name={slug[1]} />
          <div className="markdown-body mt-10" dangerouslySetInnerHTML={{ __html: body ?? "" }} />
          <BlockSpecSections name={slug[1]} contract={contract} />
        </>
      ) : isKitchenSink ? (
        <PageEnhancements slug={slugPath} />
      ) : (
        <>
          <div className="markdown-body" dangerouslySetInnerHTML={{ __html: body ?? "" }} />
          <PageEnhancements slug={slugPath} />
        </>
      )}
      <PrevNextNav prev={prev} next={next} />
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
