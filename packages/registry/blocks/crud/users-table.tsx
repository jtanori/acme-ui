"use client";

import * as React from "react";
import UsersPage, { type CrudUser } from "./page";

/**
 * Seeded demo wiring for the CRUD block: mock rows + in-memory mutations.
 * The empty state remains reachable by deleting every row or filtering.
 */
export const seededUsers: CrudUser[] = [
  { id: "u01", name: "Lucía Fernández", email: "lucia.fernandez@acme.com", role: "admin", status: "active", amount: "$4,860" },
  { id: "u02", name: "Marco Ruiz", email: "marco.ruiz@acme.com", role: "admin", status: "active", amount: "$3,120" },
  { id: "u03", name: "Carmen Ortiz", email: "carmen.ortiz@acme.com", role: "admin", status: "active", amount: "$2,940" },
  { id: "u04", name: "Diego Fuentes", email: "diego.fuentes@acme.com", role: "member", status: "inactive", amount: "$640" },
  { id: "u05", name: "Ana Beltrán", email: "ana.beltran@acme.com", role: "member", status: "pending", amount: "$1,075" },
  { id: "u06", name: "Jorge Cámara", email: "jorge.camara@acme.com", role: "member", status: "active", amount: "$2,210" },
  { id: "u07", name: "Marta Iglesias", email: "marta.iglesias@acme.com", role: "member", status: "active", amount: "$1,890" },
  { id: "u08", name: "Pablo Serrano", email: "pablo.serrano@acme.com", role: "member", status: "active", amount: "$1,460" },
  { id: "u09", name: "Elena Navarro", email: "elena.navarro@acme.com", role: "member", status: "active", amount: "$2,705" },
  { id: "u10", name: "Raúl Delgado", email: "raul.delgado@acme.com", role: "member", status: "pending", amount: "$980" },
  { id: "u11", name: "Sofía Mendieta", email: "sofia.mendieta@acme.com", role: "member", status: "active", amount: "$1,320" },
  { id: "u12", name: "Hugo Palacios", email: "hugo.palacios@acme.com", role: "viewer", status: "inactive", amount: "$210" },
  { id: "u13", name: "Irene Solano", email: "irene.solano@acme.com", role: "viewer", status: "active", amount: "$540" },
  { id: "u14", name: "Tomás Aguirre", email: "tomas.aguirre@acme.com", role: "member", status: "active", amount: "$1,785" },
  { id: "u15", name: "Valeria Ríos", email: "valeria.rios@acme.com", role: "member", status: "pending", amount: "$860" },
  { id: "u16", name: "Andrés Quintana", email: "andres.quintana@acme.com", role: "member", status: "active", amount: "$2,030" },
  { id: "u17", name: "Paula Herrero", email: "paula.herrero@acme.com", role: "viewer", status: "active", amount: "$475" },
  { id: "u18", name: "Iván Cordero", email: "ivan.cordero@acme.com", role: "member", status: "inactive", amount: "$390" },
];

export function UsersTable() {
  const [users, setUsers] = React.useState<CrudUser[]>(seededUsers);
  const [status, setStatus] = React.useState<"pending" | "error" | "success">("success");

  return (
    <UsersPage
      users={users}
      status={status}
      showAmount
      onRetry={() => {
        setStatus("pending");
        setTimeout(() => setStatus("success"), 1200);
      }}
      onDeleteSelected={(ids) => {
        setUsers((prev) => prev.filter((u) => !ids.includes(u.id)));
      }}
      onArchiveSelected={(ids) => {
        setUsers((prev) =>
          prev.map((u) => (ids.includes(u.id) ? { ...u, status: "inactive" as const } : u)),
        );
      }}
    />
  );
}
