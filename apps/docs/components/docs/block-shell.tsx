"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Copy, FileText, Monitor, Smartphone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { registryItemUrl } from "@/lib/config";

type Viewport = "desktop" | "mobile";

export function BlockShell({
  block,
  children,
}: {
  block: string;
  children: React.ReactNode;
}) {
  const [viewport, setViewport] = React.useState<Viewport>("desktop");
  const [copied, setCopied] = React.useState(false);
  const installCommand = `npx shadcn@latest add ${registryItemUrl(block)}`;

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

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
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
            aria-label={`Ver contrato de ${block}`}
            className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-background px-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <FileText aria-hidden="true" className="size-4" />
            <span className="hidden sm:inline">Docs</span>
          </Link>
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-auto bg-background p-4">
        <div className={viewport === "mobile" ? "mx-auto w-full max-w-sm" : "w-full"}>
          {children}
        </div>
      </main>
    </div>
  );
}
