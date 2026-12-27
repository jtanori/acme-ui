"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;
const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

export function CardPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => {
    const variant = asString(props, "variant", "default") as "default" | "interactive";
    return (
      <Card variant={variant} className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>{asString(props, "title", "Resumen del mes")}</CardTitle>
          {asBoolean(props, "description") ? (
            <CardDescription>12 pedidos · 4 pendientes de envío.</CardDescription>
          ) : null}
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          El contenido va en <code className="font-mono text-xs">CardContent</code>.
        </CardContent>
        {asBoolean(props, "footer") ? (
          <CardFooter>
            <Button size="sm" variant={variant === "interactive" ? "default" : "outline"}>
              Ver detalle
            </Button>
          </CardFooter>
        ) : null}
      </Card>
    );
  })(props, update);
}
