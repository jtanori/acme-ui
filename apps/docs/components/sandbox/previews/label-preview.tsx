"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;

export function LabelPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => (
    <div className="grid w-full max-w-xs gap-2">
      <Label htmlFor="sandbox-label-input">{asString(props, "text", "Correo electrónico")}</Label>
      <Input id="sandbox-label-input" placeholder="tu@correo.com" />
    </div>
  ))(props, update);
}
