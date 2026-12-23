"use client";

import * as React from "react";
import contractsData from "@/lib/generated/contracts.json";

interface ContractInfo {
  name: string;
  type: string;
  files: string[];
  dependencies: string[];
  registryDependencies: string[];
  surface: string;
  api: string;
  anatomy: string;
  slots: string[];
  states: string;
  checklist: string[];
  raw: string;
}

const contracts = contractsData as Record<string, ContractInfo>;

export function ContractTable({ component }: { component: string }) {
  const contract = contracts[component];
  if (!contract) {
    return (
      <p className="my-4 text-sm text-muted-foreground">Sin contrato para «{component}».</p>
    );
  }

  const rows: Array<[string, React.ReactNode]> = [
    ["Tipo", <code key="t" className="font-mono text-xs">{contract.type}</code>],
    ["Archivo(s)", <span key="f" className="font-mono text-xs">{contract.files.join(", ") || "—"}</span>],
    [
      "Dependencias",
      <span key="d" className="font-mono text-xs">
        {contract.dependencies.length > 0 || contract.registryDependencies.length > 0
          ? [...contract.dependencies, ...contract.registryDependencies].join(", ")
          : "—"}
      </span>,
    ],
    ["Superficie", contract.surface || "—"],
    ["API", contract.api || "—"],
    ["Anatomía", contract.anatomy || "—"],
    ["Estados & A11y", contract.states || "—"],
  ];

  return (
    <div className="my-4 overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full text-sm">
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label} className="border-b border-border last:border-0">
              <th className="w-40 shrink-0 bg-muted/40 px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {label}
              </th>
              <td className="px-3 py-2 align-top text-sm">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {contract.checklist.length > 0 && (
        <div className="border-t border-border p-3">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Checklist de verificación
          </p>
          <ul className="grid gap-1 text-xs">
            {contract.checklist.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-0.5 inline-block size-3 shrink-0 rounded-[3px] border border-border" />
                <span className="text-muted-foreground">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
