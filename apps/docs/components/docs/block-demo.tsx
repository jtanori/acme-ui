"use client";

import * as React from "react";
import Link from "next/link";
import { Maximize2 } from "lucide-react";
import { useTheme } from "next-themes";
import { hasBlockDemo } from "@/components/block-demos";

/**
 * Contract-page preview. Renders the block through the embed iframe route
 * (same as the fullscreen BlockShell preview) instead of inline: real
 * registry blocks carry their own page chrome (shell, `<h1>` titles,
 * `h-svh` layouts) meant for a document of their own, and viewport
 * breakpoints must respond to the preview width, not the docs page width.
 */
export function BlockDemo({ name, title, description }: { name: string; title?: string; description?: string }) {
  const [viewport, setViewport] = React.useState<"desktop" | "mobile">("desktop");
  const { resolvedTheme } = useTheme();
  const known = hasBlockDemo(name);
  const embedSrc = `/docs/blocks/${name}/embed?theme=${resolvedTheme === "dark" ? "dark" : "light"}`;

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-3 py-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Block · {name}
          </p>
          {title && <p className="text-sm font-medium">{title}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1">
            {([["desktop", "Desktop"], ["mobile", "Móvil"]] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setViewport(value)}
                aria-pressed={viewport === value}
                className={`rounded-md px-2 py-1 text-xs font-medium ${
                  viewport === value
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {/* The standalone shell links here via "Docs"; this is the way back.
              Without it the full-screen version is unreachable from the docs. */}
          <Link
            href={`/docs/blocks/${name}`}
            target="_blank"
            rel="noreferrer"
            aria-label={`Abrir ${name} en pantalla completa`}
            className="inline-flex h-8 items-center gap-2 rounded-md border border-border bg-background px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <Maximize2 aria-hidden="true" className="size-4" />
            <span className="hidden sm:inline">Pantalla completa</span>
          </Link>
        </div>
      </div>
      <div className="bg-background">
        {known ? (
          <div className={viewport === "mobile" ? "mx-auto w-full max-w-sm" : "w-full"}>
            <iframe
              key={embedSrc}
              src={embedSrc}
              title={`Vista previa de ${name}`}
              loading="lazy"
              className="h-128 w-full border-0 bg-background"
            />
          </div>
        ) : (
          <p className="p-4 text-sm text-muted-foreground">Demo no disponible para «{name}».</p>
        )}
      </div>
      {description && (
        <div className="border-t border-border bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
          {description}
        </div>
      )}
    </div>
  );
}
