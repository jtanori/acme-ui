"use client";

import { Button } from "@/components/ui/button";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;
const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

export function ButtonPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => (
    <Button
      variant={asString(props, "variant", "default") as "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"}
      size={asString(props, "size", "default") as "sm" | "default" | "lg"}
      loading={asBoolean(props, "loading")}
      disabled={asBoolean(props, "disabled") || asBoolean(props, "loading")}
      className="transition-all"
    >
      {asBoolean(props, "loading") ? "Guardando…" : "Guardar cambios"}
    </Button>
  ))(props, update);
}
