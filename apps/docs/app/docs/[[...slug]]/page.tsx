import { notFound } from "next/navigation";
import { readFileSync, readdirSync, statSync } from "fs";
import { join } from "path";
import { marked } from "marked";
import { PageEnhancements } from "@/components/docs/page-enhancements";
import { canonicalizeRegistryUrls } from "@/lib/config";

const CONTENT_DIR = join(process.cwd(), "content/docs");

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

export default async function DocPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug ?? [];
  const slugPath = slug.length > 0 ? slug.join("/") : "index";
  const filePath = join(CONTENT_DIR, `${slugPath}.mdx`);

  let raw: string;
  try {
    raw = readFileSync(filePath, "utf-8");
  } catch {
    try {
      const altPath = join(CONTENT_DIR, `${slugPath}.md`);
      raw = readFileSync(altPath, "utf-8");
    } catch {
      return notFound();
    }
  }

  const { frontMatter, content } = parseFrontmatter(raw);
  const html = marked(canonicalizeRegistryUrls(content as string));

  const title =
    frontMatter && typeof frontMatter.title === "string"
      ? frontMatter.title
      : "Untitled";

  return (
    <article className="prose prose-sm md:prose-base lg:prose-lg max-w-none">
      <h1 className="text-2xl font-bold tracking-tight mb-4">{title}</h1>
      <div className="markdown-body" dangerouslySetInnerHTML={{ __html: html }} />
      <PageEnhancements slug={slugPath} />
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
  return [
    { slug: [] as string[] },
    ...files
      .filter((s) => s !== "index")
      .map((slug) => ({ slug: slug.split("/") })),
  ];
}
