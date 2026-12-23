"use client";

import * as React from "react";
import { CrudPage } from "./page";

export function UsersTable() {
  const [users, setUsers] = React.useState<any[]>([]);
  const [status, setStatus] = React.useState<"pending" | "error" | "success">("success");

  return (
    <CrudPage
      users={users}
      status={status}
      onRetry={() => {
        setStatus("pending");
        setTimeout(() => setStatus("success"), 1200);
      }}
      onDeleteSelected={(ids) => {
        setUsers((prev) => prev.filter((u) => !ids.includes(u.id)));
      }}
    />
  );
}
