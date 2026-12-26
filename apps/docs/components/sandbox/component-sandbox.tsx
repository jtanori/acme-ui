"use client";

import * as React from "react";
import { RefreshCw, SlidersHorizontal } from "lucide-react";
import catalogData from "@/lib/generated/catalog.json";
import { ComponentDemo } from "@/components/demos";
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
import { SANDBOX_DEFINITIONS } from "./definitions";
import type { SandboxControl, SandboxPropValue, SandboxProps } from "./types";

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

  const updateProp = React.useCallback((key: string, value: SandboxPropValue) => {
    setProps((previous) => ({ ...previous, [key]: value }));
  }, []);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {selectable ? (
          <div className="flex items-center gap-2">
            <Label htmlFor="sandbox-component" className="text-xs text-muted-foreground">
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
          <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
            <SlidersHorizontal aria-hidden="true" className="size-4 text-primary" />
            <span>{title}</span>
          </div>
        )}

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

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-muted/30 p-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal aria-hidden="true" className="size-4 text-primary" />
            <span className="font-mono text-xs font-semibold text-foreground">
              Controlador de Estado
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {definition && definition.controls.length > 0 ? (
              definition.controls.map((control) => (
                <ControlField
                  key={control.key}
                  control={control}
                  value={props[control.key]}
                  onChange={(value) => updateProp(control.key, value)}
                />
              ))
            ) : (
              <span className="text-xs text-muted-foreground">
                Sin controles configurables para este componente; usa la vista previa.
              </span>
            )}
          </div>
        </div>

        <div
          className={
            view === "preview"
              ? "flex min-h-56 items-center justify-center bg-background/50 p-8 sm:p-12"
              : "min-h-56 bg-background/50 p-4"
          }
        >
          {view === "preview" ? (
            definition ? (
              definition.render(props, updateProp)
            ) : (
              <ComponentDemo name={selected} />
            )
          ) : (
            <pre className="overflow-x-auto rounded-md border border-border bg-muted/50 p-4 font-mono text-xs text-foreground">
              {code}
            </pre>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3">
          <span className="font-mono text-xs text-muted-foreground">{selected}</span>
          <span className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
            <RefreshCw aria-hidden="true" className="size-4" />
            {definition ? "ready" : "preview"}
          </span>
        </div>
      </div>
    </div>
  );
}
