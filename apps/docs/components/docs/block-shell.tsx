"use client";

import * as React from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { Check, Copy, FileText, Monitor, Smartphone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { registryItemUrl } from "@/lib/config";

type Viewport = "desktop" | "mobile";

/**
 * Applies the docs theme (passed via ?theme=) to the embed document so the
 * preview iframe matches the surrounding docs theme. The iframe is a
 * separate document, so the parent's `.dark` class does not cascade into it.
 */
export function EmbedThemeSync() {
  React.useEffect(() => {
    const theme = new URLSearchParams(window.location.search).get("theme");
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
    }
  }, []);
  return null;
}

export function BlockShell({
  block,
  registryUrl,
}: {
  block: string;
  registryUrl?: string;
  // Accepted for layout compatibility; the preview renders via iframe.
  children?: React.ReactNode;
}) {
  const [viewport, setViewport] = React.useState<Viewport>("desktop");
  const [copied, setCopied] = React.useState(false);
  const { resolvedTheme } = useTheme();
  const installCommand = `npx shadcn@latest add ${registryItemUrl(block, registryUrl)}`;

  const copyCommand = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(installCommand);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const viewportButton = (value: Viewport, label: string, Icon: typeof Monitor) => {
    const active = viewport === value;
    return (
      <button
        type="button"
        onClick={() => setViewport(value)}
        aria-pressed={active}
        aria-label={label}
        className={
          active
            ? "inline-flex h-8 items-center gap-2 rounded-md bg-background px-2 text-xs font-medium text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            : "inline-flex h-8 items-center gap-2 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        }
      >
        <Icon aria-hidden="true" className="size-4" />
        <span className="hidden sm:inline">{label}</span>
      </button>
    );
  };

  // The block renders in an iframe so viewport breakpoints (md:, sidebar
  // offcanvas, …) respond to the preview width instead of the docs window
  // width, and floating elements position against the app viewport. The
  // frame itself never scrolls: the iframe document owns its scrollport.
  //
  // The frame needs a *definite* height (h-svh, not min-h-svh): main below is
  // flex-1 and the iframe is h-full, so an indefinite height made the preview
  // collapse to the iframe's intrinsic size and the rest of the page went
  // blank (#105).
  const embedSrc = `/docs/blocks/${block}/embed?theme=${resolvedTheme === "dark" ? "dark" : "light"}`;

  return (
    <div className="flex h-svh flex-col overflow-hidden bg-background text-foreground">
      <header className="sticky top-0 z-(--z-sticky) flex min-h-14 flex-wrap items-center justify-between gap-2 border-b border-border bg-background/80 px-4 py-2 backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-2">
          <h1 className="truncate font-mono text-sm font-semibold text-foreground">{block}</h1>
          <Badge variant="secondary" className="hidden font-mono sm:inline-flex">
            registry:block
          </Badge>
        </div>

        <div
          role="group"
          aria-label="Viewport"
          className="flex items-center gap-1 rounded-md border border-border bg-muted/40 p-1"
        >
          {viewportButton("desktop", "Desktop", Monitor)}
          {viewportButton("mobile", "Móvil", Smartphone)}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copyCommand}
            title={installCommand}
            aria-label="Copiar comando de instalación"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-background px-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            {copied ? (
              <Check aria-hidden="true" className="size-4 text-success" />
            ) : (
              <Copy aria-hidden="true" className="size-4" />
            )}
            <span className="hidden lg:inline">{copied ? "Copiado" : "Copiar comando"}</span>
          </button>
          <ThemeToggle />
          <Link
            href={`/docs/blocks/${block}/docs`}
            className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-background px-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <FileText aria-hidden="true" className="size-4" />
            <span className="hidden sm:inline">Docs</span>
            <span className="sr-only">— contrato del bloque {block}</span>
          </Link>
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-hidden bg-background">
        <div className={viewport === "mobile" ? "mx-auto h-full w-full max-w-sm" : "h-full w-full"}>
          <iframe
            key={embedSrc}
            src={embedSrc}
            title={`Vista previa de ${block}`}
            className="h-full w-full border-0 bg-background"
          />
        </div>
      </main>
    </div>
  );
}
