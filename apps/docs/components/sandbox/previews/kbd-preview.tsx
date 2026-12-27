"use client";

import { Kbd } from "@/components/ui/kbd";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;

export function KbdPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => (
    <Kbd variant={asString(props, "variant", "default") as "default" | "inverted"}>
      {asString(props, "label", "⌘K") || "⌘K"}
    </Kbd>
  ))(props, update);
}
