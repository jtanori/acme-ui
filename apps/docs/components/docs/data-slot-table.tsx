"use client";

import * as React from "react";
import contractsData from "@/lib/generated/contracts.json";

interface ContractInfo {
  slots: string[];
}

const contracts = contractsData as Record<string, ContractInfo>;

export function DataSlotTable({ component }: { component: string }) {
  const contract = contracts[component];
  if (!contract) return null;

  const slots = contract.slots.length > 0 ? contract.slots : [component];
  return (
    <div className="my-4 grid gap-2 sm:grid-cols-2">
      {slots.map((slot) => (
        <div
          key={slot}
          className="flex items-center gap-2 rounded-md border border-border bg-muted/30 px-3 py-2"
        >
          <code className="rounded bg-primary/10 px-1.5 py-0.5 font-mono text-xs text-primary">
            data-slot=&quot;{slot}&quot;
          </code>
          <span className="text-[11px] text-muted-foreground">hook estable (R11)</span>
        </div>
      ))}
    </div>
  );
}
