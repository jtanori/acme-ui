"use client";

import { Settings } from "lucide-react";
import { KitchenSinkSection } from "../kitchen-sink-section";
import { meta } from "./meta";
import { SurfaceVisualizer } from "../surface-visualizer";
import { ZIndexStack } from "../z-index-stack";
import { Button } from "@/components/ui/button";
import { formatRatio } from "@/lib/color-utils";
import { getSemanticPairs, getTokenGroups } from "@/lib/tokens-parser";

const SPACING_STEPS = [1, 2, 3, 4, 6, 8, 12, 16];

const RADII = [
  { label: "sm · 6px", className: "rounded-sm" },
  { label: "md · 8px", className: "rounded-md" },
  { label: "lg · 10px", className: "rounded-lg" },
  { label: "xl · 14px", className: "rounded-xl" },
  { label: "full", className: "rounded-full" },
];

const TYPE_SCALE = [
  { label: "36 · semibold", className: "text-4xl font-semibold" },
  { label: "30 · semibold", className: "text-3xl font-semibold" },
  { label: "24 · semibold", className: "text-2xl font-semibold" },
  { label: "20 · medium", className: "text-xl font-medium" },
  { label: "14 · regular", className: "text-sm" },
  { label: "12 · muted", className: "text-xs text-muted-foreground" },
];
export function FoundationsKitchenSink() {
  const tokenGroups = getTokenGroups().filter(
    (group) => group.id === "neutral" || group.id === "accent"
  );
  const semanticPairs = getSemanticPairs();

  return (
    <div className="mt-8 grid gap-6" aria-label="Kitchen sink de foundations">
      <KitchenSinkSection {...meta("foundations", 0)}>
        <p className="text-sm text-muted-foreground">
          Primitivas OKLCH de la paleta Stitch Grupo A. Prohibidas en componentes (R1).
        </p>
        <div className="mt-4 grid gap-6">
          {tokenGroups.map((group) => (
            <div key={group.id}>
              <h3 className="text-sm font-semibold text-foreground">{group.label}</h3>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                {group.tokens.map((token) => (
                  <div key={token.name} className="overflow-hidden rounded-lg border border-border bg-card">
                    <div
                      className="h-12 w-full"
                      style={{ background: `var(--${token.name})` }}
                      aria-hidden="true"
                    />
                    <div className="p-2">
                      <p className="truncate font-mono text-xs text-foreground">--{token.name}</p>
                      <p className="truncate font-mono text-xs text-muted-foreground">{token.light}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("foundations", 1)}>
        <p className="text-sm text-muted-foreground">
          Cada superficie con su par -foreground obligatorio (R2) y contraste medido (R5).
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {semanticPairs.map((pair) => (
            <div
              key={pair.name}
              className="rounded-xl border border-border p-4"
              style={{ background: `var(--${pair.name})`, color: `var(--${pair.foreground})` }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-2xl font-semibold">Aa</span>
                <span className="font-mono text-xs">{formatRatio(pair.lightRatio)}</span>
              </div>
              <p className="mt-2 font-mono text-xs">
                --{pair.name} / --{pair.foreground}
              </p>
            </div>
          ))}
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("foundations", 2)}>
        <p className="text-sm text-muted-foreground">
          Escala tipográfica del sistema, de 36px a 12px con Inter.
        </p>
        <div className="mt-4 grid gap-3">
          {TYPE_SCALE.map((item) => (
            <div key={item.label} className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-3 last:border-0">
              <span className={item.className}>Aa Sistema de diseño</span>
              <span className="font-mono text-xs text-muted-foreground">{item.label}</span>
            </div>
          ))}
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("foundations", 3)}>
        <p className="text-sm text-muted-foreground">
          Alturas de botón alineadas con el grid: 32px (sm), 36px (default) y 40px (lg).
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button size="sm">sm · 32px</Button>
          <Button size="default">default · 36px</Button>
          <Button size="lg">lg · 40px</Button>
          <Button size="icon" aria-label="Ajustes">
            <Settings aria-hidden="true" />
          </Button>
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("foundations", 4)}>
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">
              Spacing base de 4px usado por el layout y los componentes.
            </p>
            <div className="mt-4 grid gap-2">
              {SPACING_STEPS.map((step) => (
                <div key={step} className="flex items-center gap-3">
                  <span className="w-14 font-mono text-xs text-muted-foreground">{step * 4}px</span>
                  <div
                    className="h-3 rounded-sm bg-primary"
                    style={{ width: `${step * 4}px` }}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs text-muted-foreground">space-{step}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">
              Escala semántica de radios derivada de --radius (R15).
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {RADII.map((radius) => (
                <div
                  key={radius.label}
                  className={`flex h-20 items-center justify-center border border-border bg-card font-mono text-xs text-muted-foreground ${radius.className}`}
                >
                  {radius.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("foundations", 5)}>
        <div className="grid gap-6">
          <SurfaceVisualizer />
          <ZIndexStack />
        </div>
      </KitchenSinkSection>
    </div>
  );
}
