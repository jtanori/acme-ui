"use client";

import { Switch } from "@/components/ui/switch";

import type { SandboxProps, SandboxUpdate } from "../types";

const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

export function SwitchPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => (
    <Switch
      checked={asBoolean(props, "checked")}
      onCheckedChange={(checked) => update("checked", checked)}
      disabled={asBoolean(props, "disabled")}
      aria-label="Notificación"
    />
  ))(props, update);
}
