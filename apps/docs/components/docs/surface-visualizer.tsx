"use client";

import * as React from "react";

const LEVELS = [
  {
    level: 0,
    name: "Canvas",
    className: "bg-background",
    description: "Fondo de la app. Sin borde ni sombra.",
    z: "—",
  },
  {
    level: 1,
    name: "Contenido",
    className: "bg-card border border-border shadow-sm",
    description: "Card, Table, Alert. `rounded-xl`.",
    z: "base",
  },
  {
    level: 2,
    name: "Flotante",
    className: "bg-popover border border-border shadow-md",
    description: "Popover, Dropdown, Select. Portal + z-popover.",
    z: "60",
  },
  {
    level: 3,
    name: "Overlay",
    className: "bg-card border border-border shadow-lg",
    description: "Dialog, Sheet. Scrim `bg-scrim` (60 % light · 70 % dark).",
    z: "40 / 50",
  },
] as const;

export function SurfaceVisualizer() {
  const [active, setActive] = React.useState<number>(1);

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {LEVELS.map((lvl) => (
          <button
            key={lvl.level}
            type="button"
            onClick={() => setActive(lvl.level)}
            className={`rounded-xl p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${lvl.className} ${
              active === lvl.level ? "ring-2 ring-ring ring-offset-2 ring-offset-background" : ""
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-muted-foreground">Nivel {lvl.level}</span>
              <span className="rounded bg-muted px-2 py-1 font-mono text-xs text-muted-foreground">
                z {lvl.z}
              </span>
            </div>
            <p className="mt-2 text-sm font-semibold">{lvl.name}</p>
            <p className="mt-1 text-xs text-muted-foreground">{lvl.description}</p>
          </button>
        ))}
      </div>
      <div className="rounded-lg border border-dashed border-border p-3 text-xs text-muted-foreground">
        Cambia el tema (arriba) para ver cómo en <strong className="text-foreground">dark</strong> la
        profundidad se comunica por <strong className="text-foreground">luminosidad</strong> y bordes
        alpha, mientras que en <strong className="text-foreground">light</strong> lo hace por sombras
        (R14).
      </div>
    </div>
  );
}
