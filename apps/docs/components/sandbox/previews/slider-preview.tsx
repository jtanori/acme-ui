"use client";

import { Slider } from "@/components/ui/slider";
import type { SandboxProps } from "../types";
import { asBoolean, asNumber, asString } from "./shared";

export function SliderPreview(props: SandboxProps) {
  const value = asNumber(props, "value", 60);
  const orientation = asString(props, "orientation", "horizontal") === "vertical" ? "vertical" : "horizontal";
  return (
    <div className={orientation === "vertical" ? "h-40" : "w-full max-w-xs"}>
      <Slider
        defaultValue={[value]}
        orientation={orientation}
        disabled={asBoolean(props, "disabled")}
        aria-label="Volumen"
      />
      <p className="mt-2 text-xs text-muted-foreground">Valor inicial: {value}</p>
    </div>
  );
}
