"use client";

import * as React from "react";
import {
  PageContainer,
  PageHeader,
  PageTitle,
  PageDescription,
} from "@/components/ui/page";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardAction,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DataState } from "@/components/ui/data-state";
import { Skeleton } from "@/components/ui/skeleton";

export type DashboardData = {
  kpis: Array<{ id: string; label: string; value: string; delta: number }>;
  series: number[];
  activity: Array<{ id: string; title: string; meta: string }>;
};

type DashboardBlockProps = {
  data?: DashboardData;
  status?: "pending" | "error" | "success";
  onRetry?: () => void;
  empty?: React.ReactNode;
};

const chartColors = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"];

function DashboardSkeleton() {
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-28 w-full rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-72 w-full rounded-xl" />
    </div>
  );
}

export function DashboardBlock({
  data,
  status = "success",
  onRetry,
  empty,
}: DashboardBlockProps) {
  return (
    <PageContainer>
      <PageHeader>
        <div>
          <PageTitle>Dashboard</PageTitle>
          <PageDescription>Resumen de actividad del equipo.</PageDescription>
        </div>
      </PageHeader>

      <DataState status={status} data={data} onRetry={onRetry} loading={<DashboardSkeleton />} empty={empty}>
        {(dashboard) => (
          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {dashboard.kpis.map((kpi) => (
                <Card key={kpi.id}>
                  <CardHeader>
                    <CardDescription>{kpi.label}</CardDescription>
                    <CardTitle className="text-2xl tabular-nums">{kpi.value}</CardTitle>
                    <CardAction>
                      <Badge variant={kpi.delta >= 0 ? "success" : "destructive"}>
                        {kpi.delta >= 0 ? "+" : ""}{kpi.delta}%
                      </Badge>
                    </CardAction>
                  </CardHeader>
                </Card>
              ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-7">
              <Card className="lg:col-span-4">
                <CardHeader>
                  <CardTitle>Actividad</CardTitle>
                  <CardDescription>Evolución de los últimos periodos.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex h-40 items-end gap-2">
                    {dashboard.series.map((value, index) => (
                      <div
                        key={index}
                        className={`flex-1 rounded-t-sm ${chartColors[index % chartColors.length]}`}
                        style={{ height: `${Math.max(4, Math.min(100, value))}%` }}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-3">
                <CardHeader>
                  <CardTitle>Reciente</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="grid gap-3">
                    {dashboard.activity.map((item) => (
                      <li key={item.id}>
                        <p className="text-sm font-medium">{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.meta}</p>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </DataState>
    </PageContainer>
  );
}
