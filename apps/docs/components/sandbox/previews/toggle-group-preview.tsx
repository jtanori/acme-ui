"use client";

import { AlignCenter, AlignLeft, AlignRight } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { SandboxProps } from "../types";
import { asBoolean, asString } from "./shared";

export function ToggleGroupPreview(props: SandboxProps) {
  const variant = asString(props, "variant", "segmented") === "outline" ? "outline" : "segmented";
  const size = asString(props, "size", "default") as "sm" | "default" | "lg";
  const disabled = asBoolean(props, "disabled");
  const multiple = asString(props, "type", "single") === "multiple";
  const orientation = asString(props, "orientation", "horizontal") === "vertical" ? "vertical" : "horizontal";

  if (multiple) {
    return (
      <ToggleGroup
        type="multiple"
        defaultValue={["left"]}
        variant={variant}
        size={size}
        disabled={disabled}
        orientation={orientation}
        aria-label="Alineación"
      >
        <ToggleGroupItem value="left" aria-label="Izquierda">
          <AlignLeft aria-hidden="true" />
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="Centro">
          <AlignCenter aria-hidden="true" />
        </ToggleGroupItem>
      </ToggleGroup>
    );
  }

  return (
    <ToggleGroup
      type="single"
      defaultValue="left"
      variant={variant}
      size={size}
      disabled={disabled}
      orientation={orientation}
      aria-label="Alineación"
    >
      <ToggleGroupItem value="left" aria-label="Izquierda">
        <AlignLeft aria-hidden="true" />
      </ToggleGroupItem>
      <ToggleGroupItem value="center" aria-label="Centro">
        <AlignCenter aria-hidden="true" />
      </ToggleGroupItem>
      <ToggleGroupItem value="right" aria-label="Derecha">
        <AlignRight aria-hidden="true" />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
