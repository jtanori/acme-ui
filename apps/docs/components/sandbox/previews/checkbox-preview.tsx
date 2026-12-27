"use client";

import { Checkbox } from "@/components/ui/checkbox";

import type { SandboxProps, SandboxUpdate } from "../types";

const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

export function CheckboxPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => (
    <Checkbox
      checked={asBoolean(props, "checked")}
      onCheckedChange={(checked) => update("checked", checked === true)}
      disabled={asBoolean(props, "disabled")}
      aria-label="Aceptar"
    />
  ))(props, update);
}
