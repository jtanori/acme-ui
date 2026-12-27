"use client";

import { ChevronDown } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { SandboxProps } from "../types";
import { asBoolean, asString } from "./shared";

export function CollapsiblePreview(props: SandboxProps) {
  const label = asString(props, "label", "Mostrar detalles");
  return (
    <Collapsible defaultOpen={asBoolean(props, "defaultOpen")} className="w-full max-w-md">
      <CollapsibleTrigger asChild>
        <button
          type="button"
          className="group flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {label}
          <ChevronDown aria-hidden="true" className="size-4 transition-transform group-data-[state=open]:rotate-180" />
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent className="pt-3 text-sm text-muted-foreground">
        El contenido se monta en la divulgación y se anuncia con aria-expanded/aria-controls.
      </CollapsibleContent>
    </Collapsible>
  );
}
