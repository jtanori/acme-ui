"use client";

import * as React from "react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { SandboxProps } from "../types";
import { asBoolean, asString } from "./shared";

const OPTIONS = [
  { value: "starter", label: "Starter" },
  { value: "pro", label: "Pro" },
  { value: "enterprise", label: "Enterprise" },
] as const;

export function RadioGroupPreview(props: SandboxProps) {
  const id = React.useId();
  const orientation = asString(props, "orientation", "vertical") === "horizontal" ? "horizontal" : "vertical";
  const value = asString(props, "value", "pro");
  return (
    <RadioGroup
      defaultValue={value}
      orientation={orientation}
      disabled={asBoolean(props, "disabled")}
      className={orientation === "horizontal" ? "flex flex-wrap gap-4" : "grid gap-2"}
      aria-label="Plan"
    >
      {OPTIONS.map((option) => (
        <div key={option.value} className="flex items-center gap-2">
          <RadioGroupItem id={`${id}-${option.value}`} value={option.value} />
          <Label htmlFor={`${id}-${option.value}`}>{option.label}</Label>
        </div>
      ))}
    </RadioGroup>
  );
}
