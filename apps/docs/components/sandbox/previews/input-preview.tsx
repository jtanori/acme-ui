"use client";

import { Input } from "@/components/ui/input";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;
const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

export function InputPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => (
    <Input
      type={asString(props, "type", "text")}
      placeholder={asString(props, "placeholder", "Escribe…")}
      aria-invalid={asBoolean(props, "invalid") || undefined}
      disabled={asBoolean(props, "disabled")}
      className="max-w-xs"
    />
  ))(props, update);
}
