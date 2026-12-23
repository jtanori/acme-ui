"use client";

import * as React from "react";
import { getRules, RULE_CATEGORIES, type RuleCategory } from "@/lib/rules-parser";
import { RuleCard } from "./rule-card";

export function RuleCatalog() {
  const rules = React.useMemo(() => getRules(), []);
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<RuleCategory | "Todas">("Todas");

  const filtered = rules.filter((r) => {
    const matchQuery =
      !query ||
      r.id.toLowerCase().includes(query.toLowerCase()) ||
      r.description.toLowerCase().includes(query.toLowerCase());
    const matchCategory = category === "Todas" || r.category === category;
    return matchQuery && matchCategory;
  });

  return (
    <div className="grid gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar reglas (R1, contraste, z-index…)"
          className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:max-w-xs"
        />
        <div className="flex flex-wrap gap-2">
          {(["Todas", ...RULE_CATEGORIES] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c as RuleCategory | "Todas")}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                category === c
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-accent"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Mostrando {filtered.length} de {rules.length} reglas.
      </p>

      <div className="grid gap-3 md:grid-cols-2">
        {filtered.map((rule) => (
          <RuleCard key={rule.id} rule={rule} />
        ))}
      </div>
      {filtered.length === 0 && (
        <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          Sin resultados para «{query}».
        </p>
      )}
    </div>
  );
}
