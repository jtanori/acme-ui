"use client";

import * as React from "react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import type { SandboxProps } from "../types";
import { asBoolean, asString } from "./shared";

export function CommandPreview(props: SandboxProps) {
  const [selected, setSelected] = React.useState("Ninguno");
  return (
    <div className="grid w-full max-w-sm gap-2">
      <div className="rounded-lg border border-border">
        <Command label={asString(props, "label", "Sugerencias")} shouldFilter={asBoolean(props, "shouldFilter")}>
          <CommandInput
            aria-label="Buscar comandos"
            placeholder={asString(props, "placeholder", "Buscar comando…")}
          />
          <CommandList>
            <CommandEmpty>Sin resultados.</CommandEmpty>
            <CommandGroup heading="Navegación">
              <CommandItem value="ir a componentes" onSelect={() => setSelected("Ir a componentes")}>
                Ir a componentes
              </CommandItem>
              <CommandItem value="ir a tokens" onSelect={() => setSelected("Ir a tokens")}>
                Ir a tokens
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </div>
      <p className="text-xs text-muted-foreground">Seleccionado: {selected}</p>
    </div>
  );
}
