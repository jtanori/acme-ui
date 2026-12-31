"use client";

import * as React from "react";
import { Check, Copy, Moon, SlidersHorizontal, Sun } from "lucide-react";
import catalogData from "@/lib/generated/catalog.json";
import tokensData from "@/lib/generated/tokens.json";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { SANDBOX_DEFINITIONS } from "./definitions";
import { SandboxPortalContext } from "./sandbox-portal";
import type { SandboxControl, SandboxPropValue, SandboxProps } from "./types";

const LazyComponentDemo = React.lazy(() =>
  import("@/components/demos").then((module) => ({ default: module.ComponentDemo }))
);

interface CatalogItem {
  name: string;
  title: string;
}

interface CatalogSection {
  group: string;
  items: CatalogItem[];
}

const catalog = catalogData as { sections: CatalogSection[] };
const componentOptions = catalog.sections
  .filter((section) => section.group === "components")
  .flatMap((section) => section.items);
const tokenThemes = tokensData as {
  light: Record<string, string>;
  dark: Record<string, string>;
};

type SandboxTheme = "light" | "dark";

function ControlField({
  control,
  value,
  onChange,
}: {
  control: SandboxControl;
  value: SandboxPropValue | undefined;
  onChange: (value: SandboxPropValue) => void;
}) {
  const id = React.useId();

  if (control.type === "boolean") {
    return (
      <label className="flex cursor-pointer items-center gap-2 text-xs">
        <span className="text-muted-foreground">{control.label}:</span>
        <Switch
          checked={value === true}
          onCheckedChange={(checked) => onChange(checked)}
          aria-label={control.label}
        />
      </label>
    );
  }

  if (control.type === "select") {
    return (
      <div className="flex items-center gap-2 text-xs">
        <Label htmlFor={id} className="font-normal text-muted-foreground">
          {control.label}:
        </Label>
        <Select
          value={typeof value === "string" ? value : control.options[0]?.value}
          onValueChange={(next) => onChange(next)}
        >
          <SelectTrigger id={id} className="h-8 w-40" aria-label={control.label}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {control.options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-xs">
      <Label htmlFor={id} className="font-normal text-muted-foreground">
        {control.label}:
      </Label>
      <Input
        id={id}
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={control.placeholder}
        className="h-8 w-40"
      />
    </div>
  );
}

export function ComponentSandbox({
  component,
  selectable = false,
}: {
  component?: string;
  selectable?: boolean;
}) {
  const fallbackName = component ?? "button";
  const [selected, setSelected] = React.useState(fallbackName);
  const [view, setView] = React.useState<"preview" | "code">("preview");
  const [sandboxTheme, setSandboxTheme] = React.useState<SandboxTheme>("light");
  const [portalContainer, setPortalContainer] = React.useState<HTMLDivElement | null>(null);
  const [copiedCode, setCopiedCode] = React.useState(false);
  const [props, setProps] = React.useState<SandboxProps>(
    () => SANDBOX_DEFINITIONS[fallbackName]?.defaultProps ?? {}
  );

  React.useEffect(() => {
    if (component) setSelected(component);
  }, [component]);

  React.useEffect(() => {
    setProps(SANDBOX_DEFINITIONS[selected]?.defaultProps ?? {});
  }, [selected]);

  const definition = SANDBOX_DEFINITIONS[selected];
  const selectedItem = componentOptions.find((item) => item.name === selected);
  const title = selectedItem?.title ?? selected;
  const code = definition
    ? definition.generateCode(props)
    : `// Sin controles configurables en el sandbox\n<${title.replace(/[^A-Za-z0-9]/g, "") || "Component"} />`;
  const codeLines = code.split("\n");

  const sandboxStyle = React.useMemo(() => {
    const source = sandboxTheme === "dark" ? tokenThemes.dark : tokenThemes.light;
    const style: Record<string, string> = {};
    for (const [key, value] of Object.entries(source)) {
      style[`--${key}`] = value;
    }
    style.colorScheme = sandboxTheme;
    return style as unknown as React.CSSProperties;
  }, [sandboxTheme]);

  const updateProp = React.useCallback((key: string, value: SandboxPropValue) => {
    setProps((previous) => ({ ...previous, [key]: value }));
  }, []);

  const copyCode = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1500);
    } catch {
      setCopiedCode(false);
    }
  };

  const hasControls = Boolean(definition && definition.controls.length > 0);

  return (
    <div className="grid gap-3">
      {/* One toolbar for the whole card: identity on the left, view controls on
          the right. The old build repeated a slider icon + title above the card
          and again inside it ("Controlador de Estado"), next to a section heading
          that already said Sandbox. */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {selectable ? (
          <div className="flex items-center gap-2">
            <Label htmlFor="sandbox-component" className="sr-only">
              Componente
            </Label>
            <Select value={selected} onValueChange={setSelected}>
              <SelectTrigger id="sandbox-component" className="h-8 w-48" aria-label="Seleccionar componente">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {componentOptions.map((item) => (
                  <SelectItem key={item.name} value={item.name}>
                    {item.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : (
          <span className="rounded-md border border-border bg-muted/40 px-2 py-1 font-mono text-xs text-muted-foreground">
            {selected}
          </span>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Tema del sandbox"
            data-sandbox-theme-toggle="true"
            className="inline-flex rounded-lg border border-border bg-background p-1"
          >
            {(["light", "dark"] as const).map((theme) => {
              const active = sandboxTheme === theme;
              return (
                <button
                  key={theme}
                  type="button"
                  onClick={() => setSandboxTheme(theme)}
                  aria-pressed={active}
                  aria-label={theme === "light" ? "Tema claro del sandbox" : "Tema oscuro del sandbox"}
                  title={theme === "light" ? "Tema claro" : "Tema oscuro"}
                  className={
                    active
                      ? "inline-flex size-7 items-center justify-center rounded-md bg-muted text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                      : "inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                  }
                >
                  {theme === "light" ? (
                    <Sun aria-hidden="true" className="size-4" />
                  ) : (
                    <Moon aria-hidden="true" className="size-4" />
                  )}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Vista del sandbox"
            className="inline-flex rounded-lg bg-muted p-1"
          >
            {(["preview", "code"] as const).map((value) => {
              const active = view === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setView(value)}
                  aria-pressed={active}
                  className={
                    active
                      ? "rounded-md bg-background px-3 py-1 text-xs font-medium text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                      : "rounded-md px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                  }
                >
                  {value === "preview" ? "Vista previa" : "Código"}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        {hasControls ? (
          <div
            data-sandbox-controls="true"
            className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-border bg-muted/30 px-4 py-3"
          >
            <span className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <SlidersHorizontal aria-hidden="true" className="size-4 text-primary" />
              Controles
            </span>
            {definition?.controls.map((control) => (
              <ControlField
                key={control.key}
                control={control}
                value={props[control.key]}
                onChange={(value) => updateProp(control.key, value)}
              />
            ))}
          </div>
        ) : null}

        <div className="flex min-h-0 flex-1 flex-col">
          {view === "preview" ? (
            <div
              ref={setPortalContainer}
              data-sandbox-theme={sandboxTheme}
              style={sandboxStyle}
              className={`flex min-h-64 flex-1 items-center justify-center bg-background p-8 text-foreground sm:p-10 ${
                sandboxTheme === "dark" ? "dark" : ""
              }`}
            >
              <SandboxPortalContext.Provider value={portalContainer}>
                <React.Suspense
                  fallback={
                    <div aria-hidden="true" className="grid w-full max-w-xs gap-2">
                      <Skeleton className="h-5 w-40" />
                      <Skeleton className="h-24 w-full" />
                    </div>
                  }
                >
                  {definition ? (
                    definition.render(props, updateProp)
                  ) : (
                    <LazyComponentDemo name={selected} />
                  )}
                </React.Suspense>
              </SandboxPortalContext.Provider>
            </div>
          ) : (
            <div className="flex min-h-64 flex-1 flex-col">
              <div className="flex items-center justify-between gap-2 border-b border-border bg-muted/30 px-4 py-2">
                <span className="font-mono text-xs text-muted-foreground">
                  Código generado desde los controles
                </span>
                <button
                  type="button"
                  onClick={copyCode}
                  aria-label="Copiar código"
                  className="inline-flex h-8 items-center gap-2 rounded-md border border-border bg-background px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {copiedCode ? (
                    <Check aria-hidden="true" className="size-4 text-success" />
                  ) : (
                    <Copy aria-hidden="true" className="size-4" />
                  )}
                  {copiedCode ? "Copiado" : "Copiar"}
                </button>
                <span role="status" aria-live="polite" className="sr-only">
                  {copiedCode ? "Código copiado" : ""}
                </span>
              </div>
              <div className="min-h-0 flex-1 overflow-auto bg-muted/40">
                <div className="flex min-h-full">
                  <div
                    aria-hidden="true"
                    className="select-none border-r border-border bg-muted/30 px-3 py-4 text-right font-mono text-xs leading-relaxed text-muted-foreground"
                  >
                    {codeLines.map((_, index) => (
                      <div key={index}>{index + 1}</div>
                    ))}
                  </div>
                  <pre
                    data-sandbox-code="true"
                    className="min-w-0 flex-1 overflow-x-auto p-4 font-mono text-xs leading-relaxed text-foreground"
                  >
                    <code>{code}</code>
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-2 text-xs text-muted-foreground">
          {hasControls ? (
            <span className="font-mono">
              {definition?.controls.length} {definition?.controls.length === 1 ? "control" : "controles"} · el
              código sigue a los controles
            </span>
          ) : (
            <span>
              Este componente no expone controles en el sandbox; sus props están documentadas en{" "}
              <a
                href="#api-props"
                className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                API Props
              </a>
              .
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
