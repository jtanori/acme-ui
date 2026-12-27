"use client";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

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

export function SheetPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => {
    const side = asSide(props, "side", "right");
    return (
      <Sheet open={asBoolean(props, "open")} onOpenChange={(next) => update("open", next)}>
        <SheetTrigger asChild>
          <Button variant="outline">Abrir sheet</Button>
        </SheetTrigger>
        <SheetContent side={side}>
          <SheetHeader>
            <SheetTitle>{asString(props, "title", "Filtros")}</SheetTitle>
            <SheetDescription>Panel desde el borde {side}.</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    );
  })(props, update);
}
