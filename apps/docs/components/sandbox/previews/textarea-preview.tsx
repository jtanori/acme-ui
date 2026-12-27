"use client";

import { Textarea } from "@/components/ui/textarea";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;
const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

export function TextareaPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => (
    <Textarea
      placeholder={asString(props, "placeholder", "Escribe…")}
      aria-invalid={asBoolean(props, "invalid") || undefined}
      disabled={asBoolean(props, "disabled")}
      className="max-w-xs"
    />
  ))(props, update);
}
