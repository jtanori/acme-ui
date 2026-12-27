"use client";

import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Underline } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export function ToggleGroupDemo() {
  return (
    <div className="grid gap-4">
      <ToggleGroup type="single" defaultValue="left" aria-label="Alineación" variant="outline">
        <ToggleGroupItem value="left" aria-label="Izquierda">
          <AlignLeft aria-hidden="true" />
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="Centro">
          <AlignCenter aria-hidden="true" />
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Derecha">
          <AlignRight aria-hidden="true" />
        </ToggleGroupItem>
      </ToggleGroup>

      <ToggleGroup type="multiple" defaultValue={["bold", "italic"]} aria-label="Formato de texto">
        <ToggleGroupItem value="bold" aria-label="Negrita">
          <Bold aria-hidden="true" />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Cursiva">
          <Italic aria-hidden="true" />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="Subrayado">
          <Underline aria-hidden="true" />
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
