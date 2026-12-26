"use client";

import * as React from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge, badgeVariants } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyTitle } from "@/components/ui/empty";
import { ErrorState } from "@/components/ui/error-state";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const BUTTON_VARIANTS = ["default", "destructive", "outline", "secondary", "ghost", "link"] as const;
const BUTTON_SIZES = ["sm", "default", "lg", "icon"] as const;
const BADGE_VARIANTS = [
  "default",
  "secondary",
  "outline",
  "destructive",
  "success",
  "warning",
  "info",
] as const;

export function VariantMatrix({ component }: { component: string }) {
  if (component === "button") {
    return (
      <div className="my-4 overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-3 py-2 text-left text-xs font-medium uppercase text-muted-foreground">
                variant \ size
              </th>
              {BUTTON_SIZES.map((size) => (
                <th key={size} className="px-3 py-2 text-left font-mono text-xs text-muted-foreground">
                  {size}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {BUTTON_VARIANTS.map((variant) => (
              <tr key={variant} className="border-b border-border last:border-0">
                <td className="px-3 py-3 font-mono text-xs text-muted-foreground">{variant}</td>
                {BUTTON_SIZES.map((size) => (
                  <td key={size} className="px-3 py-3">
                    <Button variant={variant} size={size}>
                      {size === "icon" ? "★" : "Botón"}
                    </Button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="border-t border-border bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
          Exporta <code>buttonVariants</code> (R12) para reutilizar los estilos CVA en enlaces.
        </p>
      </div>
    );
  }

  if (component === "badge") {
    return (
      <div className="my-4 flex flex-wrap gap-2 rounded-xl border border-border p-4">
        {BADGE_VARIANTS.map((variant) => (
          <Badge key={variant} variant={variant}>
            {variant}
          </Badge>
        ))}
      </div>
    );
  }

  if (component === "card") {
    return (
      <div className="my-4 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Card default</CardTitle>
            <CardDescription>Superficie Nivel 1 con sombra suave.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">Contenido de ejemplo.</CardContent>
        </Card>
        <Card variant="interactive" tabIndex={0}>
          <CardHeader>
            <CardTitle>Card interactive</CardTitle>
            <CardDescription>Hover/focus con borde y sombra elevada.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">Contenido clicable.</CardContent>
        </Card>
      </div>
    );
  }

  if (component === "kbd") {
    return (
      <div className="my-4 flex flex-wrap items-center gap-4 rounded-xl border border-border p-4">
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
        <span className="text-sm text-muted-foreground">default</span>
        <KbdGroup>
          <Kbd variant="inverted">Esc</Kbd>
        </KbdGroup>
        <span className="text-sm text-muted-foreground">inverted</span>
      </div>
    );
  }

  if (component === "empty") {
    return (
      <div className="my-4 grid gap-4 sm:grid-cols-2">
        <Empty>
          <EmptyTitle>Sin resultados</EmptyTitle>
          <EmptyDescription>Variante default centrada.</EmptyDescription>
        </Empty>
        <Empty variant="compact">
          <EmptyTitle>Sin resultados</EmptyTitle>
          <EmptyDescription>Variante compact horizontal.</EmptyDescription>
        </Empty>
      </div>
    );
  }

  if (component === "error-state") {
    return (
      <div className="my-4 grid gap-4 sm:grid-cols-2">
        <ErrorState
          title="No se pudieron cargar los datos"
          description="Variante default con Empty y retry."
          onRetry={() => undefined}
        />
        <ErrorState
          variant="compact"
          title="No se pudieron cargar los datos"
          code="ERR_TIMEOUT"
          onRetry={() => undefined}
        />
      </div>
    );
  }

  if (component === "tabs") {
    return (
      <div className="my-4 grid gap-4 rounded-xl border border-border p-4">
        <div>
          <p className="mb-2 font-mono text-xs text-muted-foreground">segmented</p>
          <Tabs defaultValue="a">
            <TabsList variant="segmented">
              <TabsTrigger value="a">Resumen</TabsTrigger>
              <TabsTrigger value="b">Actividad</TabsTrigger>
            </TabsList>
            <TabsContent value="a" className="text-sm text-muted-foreground">
              Contenido de Resumen.
            </TabsContent>
            <TabsContent value="b" className="text-sm text-muted-foreground">
              Contenido de Actividad.
            </TabsContent>
          </Tabs>
        </div>
        <div>
          <p className="mb-2 font-mono text-xs text-muted-foreground">underline</p>
          <Tabs defaultValue="a">
            <TabsList variant="underline">
              <TabsTrigger value="a">Resumen</TabsTrigger>
              <TabsTrigger value="b">Actividad</TabsTrigger>
            </TabsList>
            <TabsContent value="a" className="text-sm text-muted-foreground">
              Contenido de Resumen.
            </TabsContent>
            <TabsContent value="b" className="text-sm text-muted-foreground">
              Contenido de Actividad.
            </TabsContent>
          </Tabs>
        </div>
      </div>
    );
  }

  return null;
}

export { buttonVariants, badgeVariants };
