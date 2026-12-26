"use client";

import * as React from "react";
import contractsData from "@/lib/generated/contracts.json";

interface ContractA11y {
  a11y?: string;
  states?: string;
  rules?: string;
  checklist?: string[];
}

const contracts = contractsData as Record<string, ContractA11y>;

export function A11yNotes({ name }: { name: string }) {
  const contract = contracts[name];
  if (!contract) return null;

  return (
    <div className="grid gap-4">
      {contract.a11y && (
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-semibold">Estados & A11y</h3>
          <p className="mt-1 text-sm text-muted-foreground">{contract.a11y}</p>
        </div>
      )}
      {contract.rules && (
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-semibold">Reglas</h3>
          <p className="mt-1 text-sm text-muted-foreground">{contract.rules}</p>
        </div>
      )}
      {contract.checklist && contract.checklist.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-semibold">Checklist de verificación</h3>
          <ul className="mt-2 grid gap-1 text-sm text-muted-foreground">
            {contract.checklist.map((item, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="mt-1 inline-block size-3 shrink-0 rounded-sm border border-border" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
