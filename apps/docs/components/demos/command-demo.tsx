"use client";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";

/** Code-split: cmdk is ~12 kB gzip that only this page renders. */
export function CommandDemo() {
  return (
    <div className="w-full max-w-md rounded-lg border border-border">
      <Command>
        <CommandInput aria-label="Buscar comandos" placeholder="Buscar comando…" />
        <CommandList>
          <CommandEmpty>Sin resultados.</CommandEmpty>
          <CommandGroup heading="Navegación">
            <CommandItem value="ir a componentes">
              Ir a componentes
              <CommandShortcut>⌘C</CommandShortcut>
            </CommandItem>
            <CommandItem value="ir a tokens">
              Ir a tokens
              <CommandShortcut>⌘T</CommandShortcut>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Acciones">
            <CommandItem value="copiar comando de instalación">
              Copiar comando de instalación
              <CommandShortcut>⌘⇧I</CommandShortcut>
            </CommandItem>
            <CommandItem value="alternar tema">
              Alternar tema
              <CommandShortcut>⌘⇧T</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  );
}
