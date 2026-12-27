"use client";

import * as React from "react";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import type { SandboxProps } from "../types";
import { asBoolean, asString } from "./shared";

const COUNTRIES: ComboboxOption[] = [
  { value: "mx", label: "México" },
  { value: "es", label: "España" },
  { value: "ar", label: "Argentina" },
  { value: "co", label: "Colombia" },
];

export function ComboboxPreview(props: SandboxProps) {
  const [value, setValue] = React.useState("mx");
  const [search, setSearch] = React.useState("");
  const loading = asBoolean(props, "loading");
  const error = asBoolean(props, "error");
  return (
    <div className="grid w-full max-w-xs gap-2">
      <Combobox
        options={COUNTRIES}
        value={value}
        onValueChange={setValue}
        onSearchChange={setSearch}
        loading={loading}
        error={error ? "No se pudieron cargar los países." : undefined}
        disabled={asBoolean(props, "disabled")}
        placeholder={asString(props, "placeholder", "Elegir país…")}
        aria-label="País"
      />
      <p className="text-xs text-muted-foreground">
        Valor: <code data-combobox-value>{value || "—"}</code> · Búsqueda:{" "}
        <code data-combobox-search>{search || "—"}</code>
      </p>
    </div>
  );
}
