"use client";

import { Bold } from "lucide-react";
import { Toggle } from "@/components/ui/toggle";
import type { SandboxProps } from "../types";
import { asBoolean, asString } from "./shared";

export function TogglePreview(props: SandboxProps) {
  const rawVariant = asString(props, "variant", "default");
  const variant = rawVariant === "outline" || rawVariant === "segmented" ? rawVariant : "default";
  const size = asString(props, "size", "default") as "sm" | "default" | "lg";
  return (
    <Toggle
      aria-label="Negrita"
      variant={variant}
      size={size}
      disabled={asBoolean(props, "disabled")}
      defaultPressed={asBoolean(props, "pressed")}
    >
      <Bold aria-hidden="true" />
    </Toggle>
  );
}
