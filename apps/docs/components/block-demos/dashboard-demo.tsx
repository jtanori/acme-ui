"use client";

import * as React from "react";

import { ShellLayout } from "@/components/blocks/shell/layout";
import { DashboardBlock, type DashboardData } from "@/components/blocks/dashboard/page";
import {
  MOCK_DASHBOARD_ACTIVITY,
  MOCK_DASHBOARD_INVOICES,
  MOCK_DASHBOARD_KPIS,
  MOCK_DASHBOARD_SERIES,
} from "@/lib/mock-data";

import { DemoBar, type Status } from "./shared";

/* ── Dashboard ─────────────────────────────────────────────────────────── */
function DashboardDemo() {
  const [status, setStatus] = React.useState<Status>("success");

  const data: DashboardData = {
    kpis: MOCK_DASHBOARD_KPIS.map((kpi) => {
      const Icon = kpi.icon;
      return {
        id: kpi.id,
        label: kpi.label,
        value: kpi.value,
        delta: kpi.delta,
        icon: <Icon aria-hidden="true" />,
        goal: "goal" in kpi ? kpi.goal : undefined,
      };
    }),
    series: MOCK_DASHBOARD_SERIES,
    activity: MOCK_DASHBOARD_ACTIVITY,
    invoices: MOCK_DASHBOARD_INVOICES,
  };

  return (
    <ShellLayout
      activePath="/dashboard"
      pathname="/dashboard"
      headerProps={{
        breadcrumbs: [{ label: "Inicio", href: "#" }, { label: "Panel" }],
      }}
    >
      <DemoBar status={status} setStatus={setStatus} />
      <DashboardBlock
        data={data}
        status={status}
        onRetry={() => setStatus("success")}
        onActivityViewAll={() => setStatus("success")}
      />
    </ShellLayout>
  );
}


export { DashboardDemo };
