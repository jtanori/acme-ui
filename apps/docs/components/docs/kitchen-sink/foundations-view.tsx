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
  { label: "xs · 4px", className: "rounded-xs" },
  { label: "sm · 6px", className: "rounded-sm" },
  { label: "md · 8px", className: "rounded-md" },
  { label: "lg · 12px", className: "rounded-lg" },
  { label: "xl · 16px", className: "rounded-xl" },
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
      <KitchenSinkSection {...meta("foundations", 0)} description="Primitivas OKLCH de la paleta Stitch Grupo A. Prohibidas en componentes (R1).">
        <div className="grid gap-6">
          {tokenGroups.map((group) => (
            <div key={group.id}>
              <h3 className="text-sm font-semibold text-foreground">{group.label}</h3>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {group.tokens.map((token) => (
                  <div key={token.name} className="overflow-hidden rounded-lg border border-border bg-card">
                    <div
                      className="h-12 w-full"
                      style={{ background: `var(--${token.name})` }}
                      aria-hidden="true"
                    />
                    <div className="p-2">
                      <p className="truncate font-mono text-xs text-foreground">--{token.name}</p>
                      <p className="font-mono text-xs break-words text-muted-foreground">
                        {token.light}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("foundations", 1)} description="Cada superficie con su par -foreground obligatorio (R2) y contraste medido (R5).">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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

      <KitchenSinkSection {...meta("foundations", 2)} description="Escala tipográfica del sistema, de 36px a 12px con Inter.">
        <div className="grid gap-3">
          {TYPE_SCALE.map((item) => (
            <div key={item.label} className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-3 last:border-0">
              <span className={item.className}>Aa Sistema de diseño</span>
              <span className="font-mono text-xs text-muted-foreground">{item.label}</span>
            </div>
          ))}
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("foundations", 3)} description="Alturas de botón alineadas con el grid: 32px (sm), 36px (default) y 40px (lg).">
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">sm · 32px</Button>
          <Button size="default">default · 36px</Button>
          <Button size="lg">lg · 40px</Button>
          <Button size="icon" aria-label="Ajustes">
            <Settings aria-hidden="true" />
          </Button>
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("foundations", 4)} description="Spacing base de 4px del layout y escala semántica de radios derivada de --radius (SPEC §4.1).">
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Spacing</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Base de 4px del layout y de los componentes.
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
            <h3 className="text-sm font-semibold text-foreground">Radios</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Escala derivada de --radius: 4 / 6 / 8 / 12 / 16 px.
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

      <KitchenSinkSection {...meta("foundations", 5)} description="Niveles de superficie y su z-index: cómo se ve la profundidad en light y en dark (R13–R15).">
        <div className="grid gap-6">
          <SurfaceVisualizer />
          <ZIndexStack />
        </div>
      </KitchenSinkSection>
    </div>
  );
}
