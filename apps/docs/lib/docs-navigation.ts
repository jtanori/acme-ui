import catalogData from "@/lib/generated/catalog.json";
import { readDocFile } from "./docs-content";

export interface DocsNavEntry {
  href: string;
  title: string;
  section: string;
}

interface CatalogItem {
  name: string;
  title: string;
  href: string;
}

interface CatalogSection {
  id: string;
  label: string;
  group: string;
  items: CatalogItem[];
}

const catalog = catalogData as {
  sections: CatalogSection[];
  ecosystem?: CatalogItem[];
};

function normalizeHref(href: string): string {
  if (href.length > 1 && href.endsWith("/")) {
    return href.replace(/\/+$/, "");
  }
  return href;
}

function rootTitle(slugPath: string, fallback: string): string {
  const doc = readDocFile(slugPath);
  const title = doc?.frontMatter.title;
  return typeof title === "string" ? title : fallback;
}

let cachedSequence: DocsNavEntry[] | null = null;

export function getDocsSequence(): DocsNavEntry[] {
  if (cachedSequence) return cachedSequence;

  const entries: DocsNavEntry[] = [];
  const seen = new Set<string>();
  const push = (href: string, title: string, section: string) => {
    const normalized = normalizeHref(href);
    if (seen.has(normalized)) return;
    seen.add(normalized);
    entries.push({ href: normalized, title, section });
  };

  push("/docs", rootTitle("index", "Getting started"), "Getting Started");

  let componentsRootAdded = false;
  let blocksRootAdded = false;

  for (const section of catalog.sections) {
    if (section.group === "components" && !componentsRootAdded) {
      push("/docs/components", rootTitle("components", "Componentes"), section.label);
      componentsRootAdded = true;
    }
    if (section.group === "blocks" && !blocksRootAdded) {
      push("/docs/blocks", rootTitle("blocks", "Bloques"), section.label);
      blocksRootAdded = true;
    }

    for (const item of section.items) {
      // The catalogue already points block entries at their documentation page
      // (`/docs/blocks/<name>/docs`); appending "/docs" here produced
      // `/docs/blocks/<name>/docs/docs` and broke prev/next.
      push(item.href, item.title, section.label);
    }
  }

  for (const item of catalog.ecosystem ?? []) {
    push(item.href, item.title, "Ecosistema");
  }

  cachedSequence = entries;
  return entries;
}

export function getPrevNext(currentHref: string): {
  prev?: DocsNavEntry;
  next?: DocsNavEntry;
} {
  const sequence = getDocsSequence();
  const normalized = normalizeHref(currentHref);
  const index = sequence.findIndex((entry) => entry.href === normalized);
  if (index === -1) return {};

  return {
    prev: index > 0 ? sequence[index - 1] : undefined,
    next: index < sequence.length - 1 ? sequence[index + 1] : undefined,
  };
}
