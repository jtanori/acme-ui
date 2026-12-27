"use client";

import * as React from "react";

import { AppHeaderBlock } from "@/components/blocks/header/page";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

/** Code-split: el chunk se pide solo en la página del block (ver #134). */
export function HeaderDemo() {
  const [crumbPath, setCrumbPath] = React.useState<"proyectos" | "facturas">("proyectos");
  const [lastAction, setLastAction] = React.useState("Ninguna");
  const [withActions, setWithActions] = React.useState(true);
  const lastCrumb = crumbPath === "proyectos" ? "Proyectos" : "Facturas";

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button
          type="button"
          onClick={() => setCrumbPath((value) => (value === "proyectos" ? "facturas" : "proyectos"))}
          className="rounded-md border border-border px-2 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Cambiar ruta
        </button>
        <button
          type="button"
          onClick={() => setWithActions((value) => !value)}
          aria-pressed={withActions}
          className="rounded-md border border-border px-2 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {withActions ? "Quitar acciones" : "Mostrar acciones"}
        </button>
        <span className="text-xs text-muted-foreground">Migaja actual: {lastCrumb}</span>
        <span className="text-xs text-muted-foreground" data-header-action>
          Última acción: {lastAction}
        </span>
      </div>
      <div className="overflow-hidden rounded-lg border border-border">
        <AppHeaderBlock
          breadcrumbs={[{ label: "Inicio", href: "#" }, { label: lastCrumb }]}
          onOpenSidebar={withActions ? () => setLastAction("Abrir navegación") : undefined}
          onOpenSearch={withActions ? () => setLastAction("Abrir búsqueda") : undefined}
          notifications={
            withActions
              ? {
                  count: 2,
                  content: (
                    <>
                      <DropdownMenuItem onSelect={() => setLastAction("Abrir factura #0042")}>
                        Factura #0042 emitida
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => setLastAction("Abrir permiso de Bruno")}>
                        Permiso de Bruno actualizado
                      </DropdownMenuItem>
                    </>
                  ),
                }
              : undefined
          }
          userMenuItems={
            withActions
              ? [
                  { label: "Perfil", onSelect: () => setLastAction("Abrir perfil") },
                  { label: "Preferencias", onSelect: () => setLastAction("Abrir preferencias") },
                  "separator",
                  { label: "Cerrar sesión", onSelect: () => setLastAction("Cerrar sesión") },
                ]
              : undefined
          }
        />
      </div>
    </div>
  );
}
