"use client";

import * as React from "react";

import { ShellLayout } from "@/components/blocks/shell/layout";
import { SettingsBlock } from "@/components/blocks/settings/page";
import { MOCK_SETTINGS_VALUES } from "@/lib/mock-data";

/* ── Settings ──────────────────────────────────────────────────────────── */
function SettingsDemo() {
  const [lastAction, setLastAction] = React.useState("Ninguna");
  return (
    <ShellLayout
      activePath="/settings"
      pathname="/settings"
      headerProps={{
        breadcrumbs: [{ label: "Inicio", href: "#" }, { label: "Ajustes" }],
      }}
    >
      <div
        data-settings-action
        className="border-b border-border px-4 py-2 text-xs text-muted-foreground"
      >
        Última acción: {lastAction}
      </div>
      <SettingsBlock
        initialValues={MOCK_SETTINGS_VALUES}
        onSave={async () => {
          await new Promise((resolve) => setTimeout(resolve, 700));
          setLastAction("Cambios guardados (demo)");
        }}
        onDelete={() => setLastAction("Eliminar workspace solicitado (demo)")}
        onAvatarChange={() => setLastAction("Cambiar avatar solicitado (demo)")}
        onAvatarRemove={() => setLastAction("Eliminar avatar solicitado (demo)")}
      />
    </ShellLayout>
  );
}


export { SettingsDemo };
