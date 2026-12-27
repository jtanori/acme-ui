"use client";

import * as React from "react";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { SettingsLayout, type SettingsLayoutSection } from "@/components/ui/settings-layout";
import type { SandboxProps } from "../types";
import { asBoolean, asString } from "./shared";

export function SettingsLayoutPreview(props: SandboxProps) {
  const [name, setName] = React.useState("Acme Studio");
  const [saved, setSaved] = React.useState("Acme Studio");
  const [saving, setSaving] = React.useState(asBoolean(props, "saving"));
  const sections: SettingsLayoutSection[] = [
    {
      id: "perfil",
      label: "Perfil",
      description: "Datos visibles del workspace.",
      content: (
        <FormField label="Nombre del workspace">
          <Input value={name} onChange={(event) => setName(event.target.value)} />
        </FormField>
      ),
    },
    {
      id: "cuenta",
      label: "Cuenta",
      description: "Información de solo lectura.",
      content: <p className="text-sm text-muted-foreground">El consumidor controla el estado y las acciones.</p>,
    },
  ];

  return (
    <SettingsLayout
      title={asString(props, "title", "Configuración")}
      description="Ejemplo controlado por el consumidor."
      sections={sections}
      dirty={asBoolean(props, "dirty") || name !== saved}
      saving={saving}
      dangerTint={asBoolean(props, "dangerTint")}
      onDiscard={() => setName(saved)}
      onSave={async () => {
        setSaving(true);
        await new Promise((resolve) => setTimeout(resolve, 400));
        setSaved(name);
        setSaving(false);
      }}
    />
  );
}
