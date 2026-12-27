"use client";

import { Badge } from "@/components/ui/badge";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;

export function BadgePreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => (
    <Badge variant={asString(props, "variant", "default") as "default" | "secondary" | "outline" | "destructive" | "success" | "warning" | "info"}>
      {asString(props, "label", "Etiqueta") || "Etiqueta"}
    </Badge>
  ))(props, update);
}
