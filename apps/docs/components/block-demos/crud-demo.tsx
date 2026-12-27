"use client";

import { ShellLayout } from "@/components/blocks/shell/layout";
import { UsersTable } from "@/components/blocks/crud/users-table";

import { DemoBar, DemoNote, searchIconNote } from "./shared";

/* ── CRUD ──────────────────────────────────────────────────────────────── */
function CrudDemo() {
  return (
    <ShellLayout
      headerProps={{
        breadcrumbs: [{ label: "Inicio", href: "#" }, { label: "Usuarios" }],
      }}
    >
      <DemoBar note={<DemoNote>{searchIconNote}</DemoNote>} />
      <UsersTable />
    </ShellLayout>
  );
}


export { CrudDemo };
