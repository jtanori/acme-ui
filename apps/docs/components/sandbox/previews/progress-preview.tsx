"use client";

import { Progress } from "@/components/ui/progress";
import type { SandboxProps } from "../types";
import { asString } from "./shared";

export function ProgressPreview(props: SandboxProps) {
  const raw = asString(props, "value", "60");
  const indicator = asString(props, "indicator", "primary");
  const indicatorClassName =
    indicator === "success" ? "bg-success" : indicator === "destructive" ? "bg-destructive" : undefined;
  const value = raw === "indeterminate" ? undefined : Number(raw);
  return (
    <div className="w-full max-w-xs">
      <Progress
        value={value}
        indicatorClassName={indicatorClassName}
        aria-label={value === undefined ? "Progreso indeterminado" : `Progreso: ${value}%`}
      />
    </div>
  );
}
