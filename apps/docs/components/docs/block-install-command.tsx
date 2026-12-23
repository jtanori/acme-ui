"use client";

import * as React from "react";
import contractsData from "@/lib/generated/contracts.json";

interface ContractInfo {
  files: string[];
  registryDependencies: string[];
}

const contracts = contractsData as Record<string, ContractInfo>;

export function BlockInstallCommand({ block }: { block: string }) {
  const contract = contracts[block];
  const cmd = `npx shadcn@latest add @acme/${block}`;
  const [copied, setCopied] = React.useState(false);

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
    <div className="my-4 grid gap-3">
      <div className="flex items-center justify-between gap-2 overflow-x-auto rounded-xl border border-border bg-card p-4 font-mono text-sm">
        <code>{cmd}</code>
        <button
          type="button"
          onClick={copy}
          className="shrink-0 rounded-md border border-border px-2 py-1 text-xs text-muted-foreground hover:bg-accent"
        >
          {copied ? "Copiado" : "Copiar"}
        </button>
      </div>
      {contract && (
        <div className="rounded-xl border border-border bg-card p-4 text-sm">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Archivos que inyecta
          </p>
          <ul className="grid gap-1 font-mono text-xs">
            {contract.files.map((f) => (
              <li key={f} className="rounded bg-muted px-2 py-1">{f}</li>
            ))}
          </ul>
          {contract.registryDependencies.length > 0 && (
            <>
              <p className="mb-2 mt-4 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Arrastra del registry
              </p>
              <div className="flex flex-wrap gap-1">
                {contract.registryDependencies.map((d) => (
                  <span key={d} className="rounded-md border border-border px-1.5 py-0.5 font-mono text-[11px]">
                    {d}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
