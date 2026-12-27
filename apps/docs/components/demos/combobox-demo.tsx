"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import { FormField } from "@/components/ui/form-field";

const COUNTRIES: ComboboxOption[] = [
  { value: "mx", label: "México", description: "CDMX y zona centro" },
  { value: "es", label: "España", description: "Madrid y Barcelona" },
  { value: "ar", label: "Argentina", description: "Buenos Aires" },
  { value: "co", label: "Colombia", description: "Bogotá" },
  { value: "cl", label: "Chile", description: "Santiago" },
  { value: "pe", label: "Perú", description: "Lima" },
  { value: "br", label: "Brasil", description: "São Paulo", disabled: true },
];

export function ComboboxDemo() {
  const [value, setValue] = React.useState("mx");
  const [search, setSearch] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [disabled, setDisabled] = React.useState(false);

  return (
    <div className="grid w-full max-w-md gap-5">
      <FormField label="País" hint="Selección controlada; escribe para filtrar.">
        <Combobox
          name="country"
          options={COUNTRIES}
          value={value}
          onValueChange={setValue}
          onSearchChange={setSearch}
          loading={loading}
          error={error || undefined}
          disabled={disabled}
          placeholder="Elegir país…"
          searchPlaceholder="Buscar país…"
          emptyMessage="Sin coincidencias."
        />
      </FormField>

      <div className="grid gap-2 rounded-lg border border-border bg-muted/30 p-3 text-sm">
        <p>
          Valor: <code data-combobox-value>{value || "—"}</code>
        </p>
        <p className="text-muted-foreground">
          Búsqueda: <code data-combobox-search>{search || "—"}</code>
        </p>
      </div>

      <div role="group" aria-label="Estado de la demo" className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant={loading ? "default" : "outline"}
          size="sm"
          aria-pressed={loading}
          onClick={() => {
            setLoading((current) => !current);
            setError("");
          }}
        >
          Cargando
        </Button>
        <Button
          type="button"
          variant={error ? "default" : "outline"}
          size="sm"
          aria-pressed={Boolean(error)}
          onClick={() => {
            setError((current) => (current ? "" : "No se pudieron cargar los países."));
            setLoading(false);
          }}
        >
          Error
        </Button>
        <Button
          type="button"
          variant={disabled ? "default" : "outline"}
          size="sm"
          aria-pressed={disabled}
          onClick={() => setDisabled((current) => !current)}
        >
          Deshabilitado
        </Button>
      </div>
    </div>
  );
}
