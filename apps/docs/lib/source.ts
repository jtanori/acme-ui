import { readFileSync, readdirSync, statSync } from "fs";
import { join } from "path";

const CONTENT_DIR = join(process.cwd(), "content/docs");

export interface DocEntry {
  slug: string;
  frontMatter: Record<string, string | string[] | undefined>;
  content: string;
}

function parseFrontmatter(raw: string): { frontMatter: Record<string, string | string[] | undefined>; content: string } {
  const fmMatch = raw.match(/^---\n([\s\S]*?)\n---\n/);
  if (!fmMatch) {
    return { frontMatter: {}, content: raw };
  }

  const fmBlock = fmMatch[1];
  const frontMatter: Record<string, string | string[] | undefined> = {};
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

export function getEntries(): DocEntry[] {
  const entries: DocEntry[] = [];
  function walk(dir: string, prefix: string = "") {
    let files: string[];
    try {
      files = readdirSync(dir);
    } catch {
      return;
    }
    for (const file of files) {
      const fullPath = join(dir, file);
      let stat;
      try {
        stat = statSync(fullPath);
      } catch {
        continue;
      }
      if (stat.isDirectory()) {
        walk(fullPath, `${prefix}${file}/`);
      } else if (file.endsWith(".mdx") || file.endsWith(".md")) {
        const slug = `${prefix}${file.replace(/\.(mdx|md)$/, "")}`;
        let raw: string;
        try {
          raw = readFileSync(fullPath, "utf-8");
        } catch {
          continue;
        }
        const { frontMatter, content } = parseFrontmatter(raw);
        entries.push({ slug, frontMatter: frontMatter ?? {}, content });
      }
    }
  }
  walk(CONTENT_DIR);
  return entries;
}

export function getEntry(slug: string): DocEntry | null {
  return getEntries().find((e) => e.slug === slug) ?? null;
}
