"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;
const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

export function SelectPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => (
    <Select
      value={asString(props, "value", "a")}
      onValueChange={(value) => update("value", value)}
      disabled={asBoolean(props, "disabled")}
    >
      <SelectTrigger aria-label="Opción" className="w-48">
        <SelectValue placeholder="Selecciona" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="a">Opción A</SelectItem>
        <SelectItem value="b">Opción B</SelectItem>
        <SelectItem value="c">Opción C</SelectItem>
      </SelectContent>
    </Select>
  ))(props, update);
}
