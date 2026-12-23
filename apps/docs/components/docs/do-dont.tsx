"use client";

import * as React from "react";
import { Check, X } from "lucide-react";

interface DoDontItem {
  title: string;
  description: string;
  code?: React.ReactNode;
}

export function DoDont({ do: doItem, dont }: { do: DoDontItem; dont: DoDontItem }) {
  return (
    <div className="my-4 grid gap-4 md:grid-cols-2">
      <div className="rounded-xl border border-success/40 bg-success/5 p-4">
        <div className="flex items-center gap-2 text-success">
          <span className="flex size-6 items-center justify-center rounded-full bg-success/15">
            <Check className="size-3.5" />
          </span>
          <span className="text-sm font-semibold">{doItem.title}</span>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{doItem.description}</p>
        {doItem.code && (
          <pre className="mt-3 overflow-x-auto rounded-md border border-border bg-card p-3 font-mono text-xs">
            <code>{doItem.code}</code>
          </pre>
        )}
      </div>
      <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4">
        <div className="flex items-center gap-2 text-destructive">
          <span className="flex size-6 items-center justify-center rounded-full bg-destructive/15">
            <X className="size-3.5" />
          </span>
          <span className="text-sm font-semibold">{dont.title}</span>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{dont.description}</p>
        {dont.code && (
          <pre className="mt-3 overflow-x-auto rounded-md border border-border bg-card p-3 font-mono text-xs">
            <code>{dont.code}</code>
          </pre>
        )}
      </div>
    </div>
  );
}
