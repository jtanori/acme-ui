import { notFound } from "next/navigation";
import Link from "next/link";
import { readFileSync, readdirSync, statSync } from "fs";
import { join } from "path";
import { marked } from "marked";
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
import { canonicalizeRegistryUrls } from "@/lib/config";
import catalogData from "@/lib/generated/catalog.json";

const CONTENT_DIR = join(process.cwd(), "content/docs");

interface CatalogSection {
  id: string;
  label: string;
  group: string;
  items: Array<{ name: string; title: string; href: string }>;
}

const catalog = catalogData as { sections: CatalogSection[] };

export const dynamicParams = true;

function parseFrontmatter(raw: string): { frontMatter: Record<string, unknown>; content: string } {
  const fmMatch = raw.match(/^---\n([\s\S]*?)\n---\n/);
  if (!fmMatch) {
    return { frontMatter: {}, content: raw };
  }

  const fmBlock = fmMatch[1];
  const frontMatter: Record<string, unknown> = {};
  for (const line of fmBlock.split("\n")) {
    const colonIdx = line.indexOf(":");
    if (colonIdx > 0) {
      const key = line.slice(0, colonIdx).trim();
      const value = line.slice(colonIdx + 1).trim();
      frontMatter[key] = value;
    }
  }

  const content = raw.slice(fmMatch[0].length);
  return { frontMatter, content };
}

function stripLeadingHeadingAndDescription(content: string, description?: string): string {
  let body = content.trimStart();

  // The page header is the single canonical H1; drop the duplicated leading H1
  // from the Markdown body.
  body = body.replace(/^#\s+[^\n]*\n+/, "");

  // Drop a leading paragraph that merely repeats the frontmatter description.
  if (description) {
    const normalizedDescription = description.replace(/\s+/g, " ").trim();
    const paragraphMatch = body.match(/^([^\n]+)\n*/);
    if (paragraphMatch && paragraphMatch[1].replace(/\s+/g, " ").trim() === normalizedDescription) {
      body = body.slice(paragraphMatch[0].length);
    }
  }

  return body;
}

export default async function DocPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug ?? [];
  const slugPath = slug.length > 0 ? slug.join("/") : "index";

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
  const filePath = join(CONTENT_DIR, `${contentSlugPath}.mdx`);

  let raw: string;
  try {
    raw = readFileSync(filePath, "utf-8");
  } catch {
    try {
      const altPath = join(CONTENT_DIR, `${contentSlugPath}.md`);
      raw = readFileSync(altPath, "utf-8");
    } catch {
      return notFound();
    }
  }

  const { frontMatter, content } = parseFrontmatter(raw);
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
    : marked(canonicalizeRegistryUrls(stripLeadingHeadingAndDescription(content, description)));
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
