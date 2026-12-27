"use client";

import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { SandboxProps } from "../types";
import { asString } from "./shared";

export function ScrollAreaPreview(props: SandboxProps) {
  const orientation = asString(props, "orientation", "vertical") as "vertical" | "horizontal" | "both";
  if (orientation === "vertical") {
    return (
      <ScrollArea className="h-44 w-full max-w-xs rounded-lg border border-border">
        <ul className="grid gap-1 p-3 text-sm">
          {Array.from({ length: 16 }).map((_, index) => (
            <li key={index} className="rounded-md px-2 py-1">
              Factura #{String(2024 - index).padStart(4, "0")}
            </li>
          ))}
        </ul>
      </ScrollArea>
    );
  }
  return (
    <ScrollArea orientation={orientation} className="w-full max-w-xs rounded-lg border border-border">
      <div className="flex w-max gap-2 p-3">
        {["tokens", "componentes", "blocks", "patrones", "accesibilidad", "motion", "z-index"].map((tag) => (
          <Badge key={tag} variant="outline" className="whitespace-nowrap">
            {tag}
          </Badge>
        ))}
      </div>
    </ScrollArea>
  );
}
