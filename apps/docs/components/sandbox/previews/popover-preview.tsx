"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;
const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

export function PopoverPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => (
    <Popover open={asBoolean(props, "open")} onOpenChange={(next) => next && update("open", true)}>
      <PopoverTrigger asChild>
        <Button variant="outline">{asString(props, "trigger", "Filtrar resultados")}</Button>
      </PopoverTrigger>
      <PopoverContent className="grid w-64 gap-3">
        <div>
          <p className="text-sm font-medium">Filtros rápidos</p>
          <p className="mt-1 text-xs text-muted-foreground">Superficie Nivel 2 anclada al trigger.</p>
        </div>
        {asBoolean(props, "filters") ? (
          <div className="grid gap-2">
            <label className="flex items-center gap-2 text-sm">
              <Checkbox defaultChecked /> Solo activos
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox /> Solo mis proyectos
            </label>
          </div>
        ) : null}
        <Button size="sm" onClick={() => update("open", false)}>
          Aplicar filtros
        </Button>
      </PopoverContent>
    </Popover>
  ))(props, update);
}
