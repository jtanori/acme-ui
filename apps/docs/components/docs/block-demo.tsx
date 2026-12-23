"use client";

import * as React from "react";
import { BlockDemoContent, hasBlockDemo } from "@/components/block-demos";

export function BlockDemo({ name, title, description }: { name: string; title?: string; description?: string }) {
  const [viewport, setViewport] = React.useState<"desktop" | "mobile">("desktop");
  const known = hasBlockDemo(name);

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-3 py-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Block · {name}
          </p>
          {title && <p className="text-sm font-medium">{title}</p>}
        </div>
        <div className="flex gap-1">
          {(["desktop", "mobile"] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setViewport(v)}
              className={`rounded-md px-2 py-1 text-xs font-medium ${
                viewport === v
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {v === "desktop" ? "Desktop" : "Móvil"}
            </button>
          ))}
        </div>
      </div>
      <div className="bg-background p-4">
        {known ? (
          <div className={viewport === "mobile" ? "mx-auto max-w-[375px]" : "w-full"}>
            <BlockDemoContent name={name} />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Demo no disponible para «{name}».</p>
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
