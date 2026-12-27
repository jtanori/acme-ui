"use client";

import { ErrorState } from "@/components/ui/error-state";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;
const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

export function ErrorStatePreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => {
    const variant = asString(props, "variant", "default") as "default" | "compact";
    return (
      <ErrorState
        variant={variant}
        title={asString(props, "title", "No se pudieron cargar los datos")}
        description="La conexión se interrumpió. Vuelve a intentarlo."
        code={asBoolean(props, "code") ? "E_NETWORK_503" : undefined}
        retrying={asBoolean(props, "retrying")}
        onRetry={
          asBoolean(props, "retry")
            ? () => update("retrying", true)
            : undefined
        }
        className="w-full max-w-md"
      />
    );
  })(props, update);
}
