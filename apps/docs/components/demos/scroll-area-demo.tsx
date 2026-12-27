"use client";

import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

export function ScrollAreaDemo() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <ScrollArea className="h-56 rounded-lg border border-border">
        <ul className="grid gap-1 p-3 text-sm">
          {Array.from({ length: 24 }).map((_, index) => (
            <li key={index} className="rounded-md px-2 py-1 hover:bg-accent">
              Factura #{String(2024 - index).padStart(4, "0")}
            </li>
          ))}
        </ul>
      </ScrollArea>
      <div className="grid gap-1">
        <span className="text-xs text-muted-foreground">Eje horizontal (`orientation="horizontal"`)</span>
        <ScrollArea orientation="horizontal" className="rounded-lg border border-border">
          <div className="flex w-max gap-2 p-3">
            {["tokens", "componentes", "blocks", "patrones", "accesibilidad", "motion", "z-index"].map((tag) => (
              <Badge key={tag} variant="outline" className="whitespace-nowrap">
                {tag}
              </Badge>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
