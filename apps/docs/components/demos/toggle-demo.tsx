"use client";

import { Bold, Italic, Underline, Volume2 } from "lucide-react";
import { Toggle } from "@/components/ui/toggle";

export function ToggleDemo() {
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Toggle aria-label="Negrita" variant="outline" size="sm">
          <Bold aria-hidden="true" />
        </Toggle>
        <Toggle aria-label="Cursiva" variant="outline" size="sm">
          <Italic aria-hidden="true" />
        </Toggle>
        <Toggle aria-label="Subrayado" variant="outline" size="sm" defaultPressed>
          <Underline aria-hidden="true" />
        </Toggle>
        <Toggle aria-label="Deshabilitado" variant="outline" size="sm" disabled>
          <Bold aria-hidden="true" />
        </Toggle>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Toggle variant="outline" aria-label="Silenciar">
          <Volume2 aria-hidden="true" />
          Silenciar
        </Toggle>
      </div>
    </div>
  );
}
