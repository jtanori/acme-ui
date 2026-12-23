"use client";

import * as React from "react";
import type { Rule } from "@/lib/rules-parser";
import { Badge } from "@/components/ui/badge";

export function RuleCard({ rule }: { rule: Rule }) {
  return (
    <article
      id={rule.id.toLowerCase()}
      className="scroll-mt-20 rounded-xl border border-border bg-card p-4"
    >
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={`#${rule.id.toLowerCase()}`}
          className="rounded-md bg-primary px-2 py-0.5 font-mono text-xs font-bold text-primary-foreground"
        >
          {rule.id}
        </a>
        <Badge variant="secondary">{rule.category}</Badge>
        <Badge variant="outline">{rule.level}</Badge>
      </div>
      <h3 className="mt-2 text-sm font-semibold">{rule.title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{rule.description}</p>
    </article>
  );
}
