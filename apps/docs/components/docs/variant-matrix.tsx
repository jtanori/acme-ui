"use client";

import * as React from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge, badgeVariants } from "@/components/ui/badge";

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
        <p className="border-t border-border bg-muted/20 px-3 py-2 text-[11px] text-muted-foreground">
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

  return null;
}

export { buttonVariants, badgeVariants };
