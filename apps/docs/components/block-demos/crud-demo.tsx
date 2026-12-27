"use client";

import { ShellLayout } from "@/components/blocks/shell/layout";
import { UsersTable } from "./crud-users-table";

import { DemoBar, DemoNote, searchIconNote } from "./shared";

/* ── CRUD ──────────────────────────────────────────────────────────────── */
function CrudDemo() {
  return (
    <ShellLayout
      activePath="/users"
      pathname="/users"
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
