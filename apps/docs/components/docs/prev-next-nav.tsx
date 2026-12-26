import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { DocsNavEntry } from "@/lib/docs-navigation";

export function PrevNextNav({
  prev,
  next,
}: {
  prev?: DocsNavEntry;
  next?: DocsNavEntry;
}) {
  if (!prev && !next) return null;

  return (
    <nav
      aria-label="Paginación de documentación"
      className="mt-10 grid gap-4 border-t border-border pt-6 sm:grid-cols-2"
    >
      {prev ? (
        <Link
          href={prev.href}
          className="group flex flex-col items-start gap-1 rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-primary/50 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <ArrowLeft aria-hidden="true" className="size-4" />
            Anterior
          </span>
          <span className="text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
            {prev.title}
          </span>
          {prev.section && (
            <span className="text-xs text-muted-foreground">{prev.section}</span>
          )}
        </Link>
      ) : null}

      {next ? (
        <Link
          href={next.href}
          className={`group flex flex-col items-end gap-1 rounded-xl border border-border bg-card p-4 text-right transition-colors hover:border-primary/50 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${
            prev ? "" : "sm:col-start-2"
          }`}
        >
          <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Siguiente
            <ArrowRight aria-hidden="true" className="size-4" />
          </span>
          <span className="text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
            {next.title}
          </span>
          {next.section && (
            <span className="text-xs text-muted-foreground">{next.section}</span>
          )}
        </Link>
      ) : null}
    </nav>
  );
}
