"use client";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;
const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;
const SIDES = [
  { value: "top", label: "top" },
  { value: "right", label: "right" },
  { value: "bottom", label: "bottom" },
  { value: "left", label: "left" },
] as const;
type Side = (typeof SIDES)[number]["value"];
const asSide = (props: SandboxProps, key: string, fallback: Side): Side => {
  const value = asString(props, key, fallback);
  return (SIDES.find((side) => side.value === value)?.value ?? fallback) as Side;
};

export function TooltipPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => {
    const side = asSide(props, "side", "top");
    return (
      <TooltipProvider delayDuration={150}>
        <Tooltip open={asBoolean(props, "open")} onOpenChange={(next) => next && update("open", true)}>
          <TooltipTrigger asChild>
            <Button variant="outline">Pasar el cursor</Button>
          </TooltipTrigger>
          <TooltipContent side={side}>{asString(props, "content", "Guardar cambios")}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  })(props, update);
}
