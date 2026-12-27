"use client";

import { Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;
const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

export function EmptyPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => {
    const variant = asString(props, "variant", "default") as "default" | "compact";
    return (
      <Empty variant={variant} className="w-full max-w-md">
        <EmptyMedia variant="icon">
          <Inbox aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>{asString(props, "title", "Sin resultados")}</EmptyTitle>
        <EmptyDescription>Prueba con otros filtros o crea el primer elemento.</EmptyDescription>
        {asBoolean(props, "action") ? (
          <EmptyContent className={variant === "compact" ? "ml-auto" : undefined}>
            <Button size="sm">Crear elemento</Button>
          </EmptyContent>
        ) : null}
      </Empty>
    );
  })(props, update);
}
