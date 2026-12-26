import { readFileSync } from "fs";
import { join } from "path";
import { Marked, type RendererThis, type Token, type Tokens } from "marked";
import {
  createHeadingSlugger,
  headingControlsHtml,
  stripMarkdownInline,
  type DocHeading,
} from "./docs-headings";
import { getEnhancementSections } from "./docs-sections";

export const CONTENT_DIR = join(process.cwd(), "content/docs");

export interface DocFile {
  raw: string;
  frontMatter: Record<string, unknown>;
  content: string;
}

export function parseFrontmatter(raw: string): { frontMatter: Record<string, unknown>; content: string } {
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

  return { frontMatter, content: raw.slice(fmMatch[0].length) };
}

export function stripLeadingHeadingAndDescription(content: string, description?: string): string {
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

export function readDocFile(slugPath: string): DocFile | null {
  for (const extension of ["mdx", "md"]) {
    try {
      const raw = readFileSync(join(CONTENT_DIR, `${slugPath}.${extension}`), "utf-8");
      const { frontMatter, content } = parseFrontmatter(raw);
      return { raw, frontMatter, content };
    } catch {
      /* try next extension */
    }
  }
  return null;
}

function walkTokens(tokens: Token[], visit: (token: Token) => void): void {
  for (const token of tokens) {
    visit(token);
    const childTokens = (token as Token & { tokens?: Token[] }).tokens;
    if (Array.isArray(childTokens)) {
      walkTokens(childTokens, visit);
    }
  }
}

export function extractMarkdownHeadings(content: string): DocHeading[] {
  const tokens = new Marked().lexer(content) as Token[];
  const slugger = createHeadingSlugger();
  const headings: DocHeading[] = [];

  walkTokens(tokens, (token) => {
    if (token.type !== "heading") return;
    const heading = token as Tokens.Heading;
    if (heading.depth < 2 || heading.depth > 4) return;
    const text = stripMarkdownInline(heading.text);
    headings.push({
      id: slugger(text),
      text,
      depth: heading.depth as 2 | 3 | 4,
    });
  });

  return headings;
}

export function getDocHeadings(slug: string[]): DocHeading[] {
  const slugPath = slug.length > 0 ? slug.join("/") : "index";
  const doc = readDocFile(slugPath);
  if (!doc) return [];

  const description =
    typeof doc.frontMatter.description === "string" ? doc.frontMatter.description : undefined;
  const body = stripLeadingHeadingAndDescription(doc.content, description);
  const markdownHeadings = extractMarkdownHeadings(body);
  const usedIds = new Set(markdownHeadings.map((heading) => heading.id));
  const enhancementHeadings: DocHeading[] = [];

  for (const section of getEnhancementSections(slugPath)) {
    if (usedIds.has(section.id)) continue;
    usedIds.add(section.id);
    enhancementHeadings.push({
      id: section.id,
      text: section.title,
      depth: 2,
    });
  }

  return [...markdownHeadings, ...enhancementHeadings];
}

export function renderMarkdownWithAnchors(content: string): string {
  const headings = extractMarkdownHeadings(content);
  let headingIndex = 0;

  const engine = new Marked({
    renderer: {
      // GFM task lists (`- [ ] …`) would render a disabled, unlabelled <input>:
      // one a11y violation per checklist item, and a control that does nothing.
      // The checklists in the contracts are tick marks for a human reader, so
      // render a presentational box and keep the text as the only content.
      checkbox(token: Tokens.Checkbox) {
        return `<span aria-hidden="true" class="mr-2 inline-block size-3 translate-y-0.5 rounded-xs border border-border align-middle"></span>`;
      },
      heading(this: RendererThis, token: Tokens.Heading) {
        const textHtml = this.parser.parseInline(token.tokens);
        if (token.depth < 2 || token.depth > 4) {
          return `<h${token.depth}>${textHtml}</h${token.depth}>\n`;
        }
        const heading = headings[headingIndex];
        headingIndex += 1;
        if (!heading) {
          return `<h${token.depth}>${textHtml}</h${token.depth}>\n`;
        }
        return `<h${token.depth} id="${heading.id}">${textHtml}${headingControlsHtml(heading.id)}</h${token.depth}>\n`;
      },
    },
  });

  // A code block wider than the column is a scrollable region: without a tab
  // stop a keyboard user cannot reach the hidden half of the line (axe
  // `scrollable-region-focusable`). tabindex on a non-overflowing <pre> costs one
  // tab stop and keeps the behaviour uniform.
  return (engine.parse(content) as string).replace(/<pre>/g, '<pre tabindex="0">');
}
