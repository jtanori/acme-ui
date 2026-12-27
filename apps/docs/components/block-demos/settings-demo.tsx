"use client";

import { ShellLayout } from "@/components/blocks/shell/layout";
import { SettingsBlock } from "@/components/blocks/settings/page";
import { MOCK_SETTINGS_VALUES } from "@/lib/mock-data";

/* ── Settings ──────────────────────────────────────────────────────────── */
function SettingsDemo() {
  return (
    <ShellLayout
      activePath="/settings"
      pathname="/settings"
      headerProps={{
        breadcrumbs: [{ label: "Inicio", href: "#" }, { label: "Ajustes" }],
      }}
    >
      <SettingsBlock
        initialValues={MOCK_SETTINGS_VALUES}
        onSave={async () => {
          await new Promise((resolve) => setTimeout(resolve, 700));
        }}
        onDelete={() => {}}
        onAvatarChange={() => {}}
        onAvatarRemove={() => {}}
      />
    </ShellLayout>
  );
}


export { SettingsDemo };
