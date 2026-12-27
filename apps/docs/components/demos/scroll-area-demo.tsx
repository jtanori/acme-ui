"use client";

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
    </div>
  );
}
