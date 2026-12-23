"use client";

import * as React from "react";
import { getSemanticPairs } from "@/lib/tokens-parser";
import { formatRatio, wcagLevel, type WcagLevel } from "@/lib/color-utils";
import { Badge } from "@/components/ui/badge";

export function ContrastChecker() {
  const pairs = getSemanticPairs();
  const [selected, setSelected] = React.useState(pairs[0]?.name ?? "");
  const [mode, setMode] = React.useState<"light" | "dark">("light");

  const pair = pairs.find((p) => p.name === selected) ?? pairs[0];
  if (!pair) return null;

  const bg = mode === "light" ? pair.lightBackground : pair.darkBackground;
  const fg = mode === "light" ? pair.lightForeground : pair.darkForeground;
  const ratio = mode === "light" ? pair.lightRatio : pair.darkRatio;
  const level: WcagLevel = ratio !== null ? wcagLevel(ratio) : "Fail";

  return (
    <div className="grid gap-4 rounded-xl border border-border bg-card p-4 md:grid-cols-2">
      <div className="grid gap-3">
        <div className="grid gap-1.5">
          <label htmlFor="contrast-pair" className="text-xs font-medium text-muted-foreground">
            Par semántico
          </label>
          <select
            id="contrast-pair"
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
          >
            {pairs.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name} / {p.foreground}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2">
          {(["light", "dark"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-md border px-3 py-1 text-xs font-medium ${
                mode === m
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground"
              }`}
            >
              {m === "light" ? "Light" : "Dark"}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-sm">{formatRatio(ratio)}</span>
          <Badge variant={level === "Fail" ? "destructive" : "success"}>{level}</Badge>
        </div>
      </div>

      <div className="grid gap-3">
        <div
          className="grid gap-3 rounded-lg border border-border p-4"
          style={{ background: bg, color: fg }}
        >
          <p className="text-sm">Texto pequeño de 14px — lectura de párrafo estándar.</p>
          <p className="text-lg font-bold">Texto grande 18px bold</p>
          <div className="h-8 rounded border" style={{ borderColor: fg }} />
        </div>
        <p className="text-[11px] text-muted-foreground">
          R5: contraste mínimo — texto normal ≥ 4.5:1 · texto grande ≥ 3:1 · AAA ≥ 7:1.
        </p>
      </div>
    </div>
  );
}
