"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";

const MANAGERS = ["npx", "pnpm", "yarn", "bun"] as const;

export function InstallCommand({ item }: { item: string }) {
  const [manager, setManager] = React.useState<(typeof MANAGERS)[number]>("npx");
  const [copied, setCopied] = React.useState(false);

  const cmd =
    manager === "npx"
      ? `npx shadcn@latest add @acme/${item}`
      : manager === "pnpm"
        ? `pnpm dlx shadcn@latest add @acme/${item}`
        : manager === "yarn"
          ? `yarn dlx shadcn@latest add @acme/${item}`
          : `bunx shadcn@latest add @acme/${item}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* noop */
    }
  }

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center gap-1 border-b border-border bg-muted/40 px-2 py-1.5">
        {MANAGERS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setManager(m)}
            className={`rounded-md px-2 py-0.5 text-xs font-medium transition-colors ${
              manager === m
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {m}
          </button>
        ))}
        <button
          type="button"
          onClick={copy}
          className="ml-auto inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-muted-foreground hover:bg-muted"
          aria-label="Copiar comando"
        >
          {copied ? <Check className="size-3 text-success" /> : <Copy className="size-3" />}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-sm">
        <code>{cmd}</code>
      </pre>
    </div>
  );
}
