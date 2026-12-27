"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;

export function SonnerPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => {
    const type = asString(props, "type", "success") as "success" | "error" | "warning" | "info";
    const message = asString(props, "message", "Cambios guardados");
    return (
      <div className="grid justify-items-center gap-3 text-center">
        <Button
          onClick={() => {
            if (type === "error") toast.error(message);
            else if (type === "warning") toast.warning(message);
            else if (type === "info") toast.info(message);
            else toast.success(message);
            update("lastFired", type);
          }}
        >
          Lanzar toast
        </Button>
        <p className="text-xs text-muted-foreground">
          El <code className="font-mono">Toaster</code> vive en el layout, así que el toast es real.
        </p>
      </div>
    );
  })(props, update);
}
