"use client";

import * as React from "react";

import { SettingsLayout, type SettingsLayoutSection } from "@/components/ui/settings-layout";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";

export function SettingsLayoutDemo() {
  const [name, setName] = React.useState("Acme Studio");
  const [savedName, setSavedName] = React.useState("Acme Studio");
  const [saving, setSaving] = React.useState(false);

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
      content: (
        <p className="text-sm text-muted-foreground">
          El consumidor controla las secciones, el estado dirty y las acciones de guardado.
        </p>
      ),
    },
    {
      id: "danger",
      label: "Zona de peligro",
      description: "Sección marcada como danger.",
      danger: true,
      content: <p className="text-sm text-muted-foreground">Acción destructiva de ejemplo.</p>,
    },
  ];

  return (
    <SettingsLayout
      title="Configuración"
      description="Ejemplo de SettingsLayout con estado controlado por el consumidor."
      sections={sections}
      dirty={name !== savedName}
      saving={saving}
      onDiscard={() => setName(savedName)}
      onSave={async () => {
        setSaving(true);
        await new Promise((resolve) => setTimeout(resolve, 500));
        setSavedName(name);
        setSaving(false);
      }}
    />
  );
}
