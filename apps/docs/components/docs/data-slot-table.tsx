"use client";

import * as React from "react";
import type { ContractInfo } from "@/lib/contracts";

export function DataSlotTable({
  component,
  contract,
}: {
  component: string;
  contract?: ContractInfo | null;
}) {
  if (!contract) return null;

  const slots = contract.slots.length > 0 ? contract.slots : [component];
  return (
    <div className="my-4 grid gap-2 sm:grid-cols-2">
      {slots.map((slot) => (
        <div
          key={slot}
          className="flex items-center gap-2 rounded-md border border-border bg-muted/30 px-3 py-2"
        >
          <code className="rounded bg-primary/10 px-2 py-1 font-mono text-xs text-primary">
            data-slot=&quot;{slot}&quot;
          </code>
          <span className="text-xs text-muted-foreground">hook estable (R11)</span>
        </div>
      ))}
    </div>
  );
}
