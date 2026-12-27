import type { DocHeading } from "@/lib/docs-headings";

export function TableOfContents({ headings }: { headings: DocHeading[] }) {
  if (headings.length === 0) return null;

  return (
    <nav aria-label="En esta página" className="grid gap-2">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        En esta página
      </p>
      <ul className="grid gap-1">
        {headings.map((heading) => (
          <li
            key={heading.id}
            className={heading.depth === 3 ? "pl-3" : heading.depth === 4 ? "pl-6" : undefined}
          >
            <a
              href={`#${heading.id}`}
              data-toc-link="true"
              title={heading.text}
              className="line-clamp-2 block w-full rounded-sm py-1 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50"
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function MobileTableOfContents({ headings }: { headings: DocHeading[] }) {
  if (headings.length === 0) return null;

  return (
    <details className="mb-6 rounded-xl border border-border bg-card p-4 xl:hidden">
      <summary className="cursor-pointer select-none text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
        En esta página
      </summary>
      <div className="mt-3">
        <TableOfContents headings={headings} />
      </div>
    </details>
  );
}
