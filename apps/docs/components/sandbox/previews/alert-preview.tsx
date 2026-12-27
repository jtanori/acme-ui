"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { SandboxProps } from "../types";
import { asString } from "./shared";

export function AlertPreview(props: SandboxProps) {
  const variant = asString(props, "variant", "default") as
    | "default"
    | "info"
    | "success"
    | "warning"
    | "destructive";
  return (
    <Alert variant={variant} className="w-full max-w-md">
      <AlertTitle>{asString(props, "title", "Cambios sin guardar")}</AlertTitle>
      <AlertDescription>
        {asString(props, "description", "Salir de la página descarta la edición del borrador.")}
      </AlertDescription>
    </Alert>
  );
}
