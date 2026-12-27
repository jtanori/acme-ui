"use client";

import { Badge, type BadgeProps } from "@/components/ui/badge";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;

export function BadgePreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => (
    <Badge
      variant={asString(props, "variant", "default") as BadgeProps["variant"]}
      className={asString(props, "radius", "default") === "rounded-md" ? "rounded-md" : undefined}
    >
      {asString(props, "label", "Etiqueta") || "Etiqueta"}
    </Badge>
  ))(props, update);
}
