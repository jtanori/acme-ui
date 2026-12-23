"use client";

import * as React from "react";
import { getSemanticPairs, getTokenGroups, getZIndexTiers, resolveToken } from "@/lib/tokens-parser";
import { formatRatio } from "@/lib/color-utils";
import { Badge } from "@/components/ui/badge";

export function TokenTable() {
  const pairs = getSemanticPairs();

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead className="border-b border-border bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-3 py-2 font-medium">Token</th>
            <th className="px-3 py-2 font-medium">Foreground</th>
            <th className="px-3 py-2 font-medium">Muestra</th>
            <th className="px-3 py-2 font-medium">Contraste light</th>
            <th className="px-3 py-2 font-medium">Contraste dark</th>
          </tr>
        </thead>
        <tbody>
          {pairs.map((pair) => (
            <tr key={pair.name} className="border-b border-border last:border-0">
              <td className="px-3 py-2 font-mono text-xs">
                <span className="inline-flex items-center gap-2">
                  <span
                    className="inline-block size-4 rounded border border-border"
                    style={{ background: `var(--${pair.name})` }}
                    aria-hidden="true"
                  />
                  --{pair.name}
                </span>
              </td>
              <td className="px-3 py-2 font-mono text-xs text-muted-foreground">
                --{pair.foreground}
              </td>
              <td className="px-3 py-2">
                <span
                  className="inline-flex rounded-md px-2 py-1 text-xs font-medium"
                  style={{
                    background: pair.lightBackground,
                    color: pair.lightForeground,
                  }}
                >
                  Texto
                </span>
              </td>
              <td className="px-3 py-2">
                <span className="inline-flex items-center gap-2">
                  <span className="font-mono text-xs">{formatRatio(pair.lightRatio)}</span>
                  <Badge variant={pair.lightLevel === "Fail" ? "destructive" : "success"}>
                    {pair.lightLevel}
                  </Badge>
                </span>
              </td>
              <td className="px-3 py-2">
                <span className="inline-flex items-center gap-2">
                  <span className="font-mono text-xs">{formatRatio(pair.darkRatio)}</span>
                  <Badge variant={pair.darkLevel === "Fail" ? "destructive" : "success"}>
                    {pair.darkLevel}
                  </Badge>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TokenGrid() {
  const groups = getTokenGroups();
  const [activeGroup, setActiveGroup] = React.useState(groups[0]?.id ?? "");
  const [copied, setCopied] = React.useState<string | null>(null);

  const group = groups.find((g) => g.id === activeGroup) ?? groups[0];

  function copyToken(name: string) {
    navigator.clipboard?.writeText(`var(--${name})`);
    setCopied(name);
    setTimeout(() => setCopied(null), 1200);
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        {groups.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setActiveGroup(g.id)}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              g.id === group?.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-accent"
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>
      {group && (
        <>
          <p className="text-sm text-muted-foreground">{group.description}</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.tokens.map((token) => (
              <button
                key={token.name}
                type="button"
                onClick={() => copyToken(token.name)}
                className="flex items-center gap-3 rounded-lg border border-border bg-card p-3 text-left transition-colors hover:border-foreground/20"
                title="Copiar variable"
              >
                <span
                  className="size-9 shrink-0 rounded-md border border-border"
                  style={{ background: `var(--${token.name})` }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-mono text-xs font-medium">
                    --{token.name}
                  </span>
                  <span className="block truncate font-mono text-[10px] text-muted-foreground">
                    {copied === token.name ? "Copiado" : token.light}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function TokenRadiiAndMotion() {
  const tokens = [
    ["--radius", resolveToken("radius") ?? "0.625rem"],
    ["--duration-fast", "100ms"],
    ["--duration-base", "150ms"],
    ["--duration-slow", "250ms"],
  ] as const;
  return (
    <div className="grid gap-2">
      {tokens.map(([name, value]) => (
        <div key={name} className="flex items-center justify-between rounded-md border border-border bg-card px-3 py-2 text-xs">
          <span className="font-mono">{name}</span>
          <span className="font-mono text-muted-foreground">{value}</span>
        </div>
      ))}
    </div>
  );
}

export function ZIndexHint() {
  const tiers = getZIndexTiers();
  return (
    <div className="flex flex-wrap gap-2 text-xs">
      {tiers.map((t) => (
        <span key={t.name} className="rounded-md border border-border bg-muted px-2 py-1 font-mono">
          {t.name}:{t.value}
        </span>
      ))}
    </div>
  );
}
