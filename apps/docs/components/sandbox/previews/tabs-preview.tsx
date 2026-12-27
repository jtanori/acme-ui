"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;

export function TabsPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => {
    const variant = asString(props, "variant", "segmented") as "segmented" | "underline";
    const count = Number(asString(props, "count", "3"));
    return (
      <Tabs defaultValue="cuenta" className="w-full max-w-md">
        <TabsList variant={variant}>
          <TabsTrigger value="cuenta">Cuenta</TabsTrigger>
          <TabsTrigger value="equipo">Equipo</TabsTrigger>
          {count === 3 ? <TabsTrigger value="facturacion">Facturación</TabsTrigger> : null}
        </TabsList>
        <TabsContent value="cuenta" className="text-sm text-muted-foreground">
          Ajustes de la cuenta.
        </TabsContent>
        <TabsContent value="equipo" className="text-sm text-muted-foreground">
          Miembros del equipo.
        </TabsContent>
        {count === 3 ? (
          <TabsContent value="facturacion" className="text-sm text-muted-foreground">
            Facturas y método de pago.
          </TabsContent>
        ) : null}
      </Tabs>
    );
  })(props, update);
}
