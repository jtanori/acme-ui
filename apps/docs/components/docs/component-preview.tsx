"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";

type Align = "center" | "start" | "stretch";

export function ComponentPreview({
  name,
  children,
  code,
  align = "center",
}: {
  name: string;
  children: React.ReactNode;
  code?: string;
  align?: Align;
}) {
  const [copied, setCopied] = React.useState(false);
  const alignClass =
    align === "center"
      ? "flex min-h-32 items-center justify-center p-6"
      : align === "stretch"
        ? "p-4"
        : "flex items-start justify-start p-6";

  async function copy() {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* noop */
    }
  }

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border bg-muted/50 px-3 py-1.5">
        <span className="font-mono text-[11px] text-muted-foreground">{name}</span>
        {code && (
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-muted-foreground hover:bg-muted"
            aria-label="Copiar código"
          >
            {copied ? <Check className="size-3 text-success" /> : <Copy className="size-3" />}
            {copied ? "Copiado" : "Copiar"}
          </button>
        )}
      </div>
      <div className={alignClass}>{children}</div>
      {code && (
        <pre className="overflow-x-auto border-t border-border bg-muted/30 p-4 text-xs font-mono text-muted-foreground">
          <code>{code}</code>
        </pre>
      )}
    </div>
  );
}
