"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;

export function AvatarPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => (
    <Avatar>
      <AvatarFallback>{asString(props, "fallback", "AC") || "AC"}</AvatarFallback>
    </Avatar>
  ))(props, update);
}
