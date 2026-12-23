"use client";

import * as React from "react";
import { getZIndexTiers } from "@/lib/tokens-parser";

export function ZIndexStack() {
  const tiers = getZIndexTiers();
  const [hovered, setHovered] = React.useState<string | null>(null);

  return (
    <div className="grid gap-2">
      {tiers.map((tier, idx) => {
        const active = hovered === tier.name;
        return (
          <div
            key={tier.name}
            onMouseEnter={() => setHovered(tier.name)}
            onMouseLeave={() => setHovered(null)}
            className={`flex items-center justify-between rounded-lg border px-3 py-2 text-sm transition-all ${
              active
                ? "border-primary bg-primary/10 text-foreground"
                : "border-border bg-card"
            }`}
            style={{ marginLeft: `${idx * 14}px` }}
          >
            <span className="flex items-center gap-2">
              <span className="font-mono text-xs text-muted-foreground">{tier.token}</span>
              <span className="font-medium capitalize">{tier.name}</span>
            </span>
            <span className="flex items-center gap-3">
              <span className="hidden text-xs text-muted-foreground sm:inline">
                {tier.components}
              </span>
              <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs font-semibold">
                {tier.value}
              </span>
            </span>
          </div>
        );
      })}
      <p className="text-[11px] text-muted-foreground">
        R15: popover (60) &gt; modal (50) — un dropdown dentro de un modal siempre queda encima.
      </p>
    </div>
  );
}
