"use client";

import { Bold } from "lucide-react";
import { Toggle } from "@/components/ui/toggle";
import type { SandboxProps } from "../types";
import { asBoolean, asString } from "./shared";

export function TogglePreview(props: SandboxProps) {
  // `segmented` no se ofrece suelto: el contrato lo reserva para un toggle
  // dentro de un `ToggleGroup` segmentado (fuera del grupo no hay track).
  const variant = asString(props, "variant", "default") === "outline" ? "outline" : "default";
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
