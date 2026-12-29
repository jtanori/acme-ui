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
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { DataState } from "@/components/ui/data-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { formatMessage } from "@/lib/utils";

export type DashboardMessages = {
  pageTitle: string;
  pageDescription: string;
  monthLabels: string[];
  chartTitle: string;
  chartPeriodsLabel: string;
  goalLabel: string;
  goalProgress: string;
  activityTitle: string;
  viewAll: string;
  invoicesTitle: string;
  recentInvoices: string;
  tableInvoice: string;
  tableCustomer: string;
  tableStatus: string;
  tableDate: string;
  tableAmount: string;
  statusPaid: string;
  statusPending: string;
  statusOverdue: string;
};

export const defaultDashboardMessages: DashboardMessages = {
  pageTitle: "Dashboard",
  pageDescription: "Resumen de actividad del equipo.",
  monthLabels: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
  chartTitle: "Ingresos mensuales",
  chartPeriodsLabel: "{title}: {count} periodos",
  goalLabel: "{label}: {current} de {target}",
  goalProgress: "{current} de {target}",
  activityTitle: "Actividad reciente",
  viewAll: "Ver todo",
  invoicesTitle: "Últimas facturas",
  recentInvoices: "{count} recientes",
  tableInvoice: "Factura",
  tableCustomer: "Cliente",
  tableStatus: "Estado",
  tableDate: "Fecha",
  tableAmount: "Importe",
  statusPaid: "Pagada",
  statusPending: "Pendiente",
  statusOverdue: "Vencida",
};

function resolveDashboardMessages(messages?: Partial<DashboardMessages>): DashboardMessages {
  return { ...defaultDashboardMessages, ...messages };
}

export type DashboardKpi = {
  id: string;
  label: string;
  value: string;
  delta: number;
  /** Optional icon rendered muted at the top-right of the KPI card. */
  icon?: React.ReactNode;
  /**
   * Meta del KPI (misma unidad que `value` no es posible inferirla, así que se
   * declara el par completo): `current`/`goal` se muestran como barra de avance.
   */
  goal?: { current: number; target: number; label?: string };
};

export type DashboardSeriesPoint = { label: string; value: number };

export type DashboardActivityTone =
  | "success"
  | "warning"
  | "info"
  | "destructive"
  | "primary"
  | "muted";

export type DashboardActivityItem = {
  id: string;
  title: string;
  meta: string;
  /** Status-dot tone; `muted` when omitted. */
  tone?: DashboardActivityTone;
  /** Relative-time label rendered at the right (e.g. "hace 12m"). */
  time?: string;
};

export type DashboardInvoiceStatus = "Pagada" | "Pendiente" | "Vencida";

export type DashboardInvoice = {
  id: string;
  label: string;
  customer: string;
  status: DashboardInvoiceStatus;
  date: string;
  amount: string;
};

export type DashboardData = {
  kpis: DashboardKpi[];
  /** Points with axis labels; bare numbers still accepted (label = month by index). */
  series: Array<number | DashboardSeriesPoint>;
  activity: DashboardActivityItem[];
  /** Optional recent-invoices region; omitted = region does not render. */
  invoices?: DashboardInvoice[];
  chartTitle?: string;
  chartYear?: number;
};

/** Porcentaje de una meta; una meta no positiva no tiene avance que medir. */
function goalPercent(current: number, target: number) {
  if (target <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((current / target) * 100)));
}

type DashboardBlockProps = {
  data?: DashboardData;
  status?: "pending" | "error" | "success";
  onRetry?: () => void;
  empty?: React.ReactNode;
  /** When given, the activity card shows the "Ver todo" action. */
  onActivityViewAll?: () => void;
  messages?: Partial<DashboardMessages>;
};

/** Sequential single-hue ramp: primary opacity steps, light → strong. */
const rampSteps = [
  "bg-primary/25",
  "bg-primary/35",
  "bg-primary/45",
  "bg-primary/55",
  "bg-primary/65",
  "bg-primary/75",
  "bg-primary/80",
  "bg-primary/85",
  "bg-primary/90",
  "bg-primary",
];

const toneDots: Record<DashboardActivityTone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  info: "bg-primary",
  destructive: "bg-destructive",
  primary: "bg-primary",
  muted: "bg-muted-foreground",
};

const invoiceStatusVariants: Record<DashboardInvoiceStatus, React.ComponentProps<typeof Badge>["variant"]> = {
  Pagada: "success",
  Pendiente: "warning",
  Vencida: "destructive",
};

function normalizeSeries(
  series: DashboardData["series"],
  monthLabels: string[]
): DashboardSeriesPoint[] {
  return series.map((point, index) =>
    typeof point === "number"
      ? { label: monthLabels[index % monthLabels.length], value: point }
      : point,
  );
}

function DashboardSkeleton() {
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-28 w-full rounded-xl" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-7">
        <Skeleton className="h-72 w-full rounded-xl lg:col-span-4" />
        <div
          className="grid content-start gap-4 rounded-xl border bg-card p-6 lg:col-span-3"
          aria-hidden="true"
        >
          <Skeleton className="h-5 w-32" />
          {/* El feed real mide `h-72`; el skeleton reserva el mismo alto. */}
          <div className="grid min-h-72 content-start gap-4">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="size-2 shrink-0 rounded-full" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-4 w-14" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <Skeleton className="h-56 w-full rounded-xl" />
    </div>
  );
}

export function DashboardBlock({
  data,
  status = "success",
  onRetry,
  empty,
  onActivityViewAll,
  messages,
}: DashboardBlockProps) {
  const t = resolveDashboardMessages(messages);
  return (
    <PageContainer>
      <PageHeader>
        <div>
          <PageTitle>{t.pageTitle}</PageTitle>
          <PageDescription>{t.pageDescription}</PageDescription>
        </div>
      </PageHeader>

      <DataState status={status} data={data} onRetry={onRetry} loading={<DashboardSkeleton />} empty={empty}>
        {(dashboard) => {
          const points = normalizeSeries(dashboard.series, t.monthLabels);
          const max = Math.max(...points.map((point) => point.value), 1);
          const chartTitle = dashboard.chartTitle ?? t.chartTitle;
          return (
            <div className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {dashboard.kpis.map((kpi) => {
                  const positive = kpi.delta >= 0;
                  return (
                    <Card key={kpi.id}>
                      <CardHeader>
                        <CardDescription>{kpi.label}</CardDescription>
                        <CardTitle className="flex items-center gap-2 text-2xl tabular-nums">
                          <span>{kpi.value}</span>
                          <Badge
                            variant={positive ? "success" : "destructive"}
                            className="rounded-full"
                          >
                            {positive ? (
                              <ArrowUpRight aria-hidden="true" className="size-3" />
                            ) : (
                              <ArrowDownRight aria-hidden="true" className="size-3" />
                            )}
                            {positive ? "+" : ""}
                            {kpi.delta}%
                          </Badge>
                        </CardTitle>
                        {kpi.icon ? (
                          <CardAction>
                            <span
                              aria-hidden="true"
                              className="text-muted-foreground [&_svg]:size-4"
                            >
                              {kpi.icon}
                            </span>
                          </CardAction>
                        ) : null}
                        {kpi.goal ? (
                          <div className="col-span-full mt-3 grid gap-1">
                            <Progress value={goalPercent(kpi.goal.current, kpi.goal.target)}
                              aria-label={`${formatMessage(t.goalLabel, {
                                label: kpi.label,
                                current: kpi.goal.current,
                                target: kpi.goal.target,
                              })}${kpi.goal.label ? ` ${kpi.goal.label}` : ""}`}
                            />
                            <span className="text-xs text-muted-foreground tabular-nums">
                              {formatMessage(t.goalProgress, {
                                current: kpi.goal.current,
                                target: kpi.goal.target,
                              })}
                              {kpi.goal.label ? ` ${kpi.goal.label}` : ""}
                            </span>
                          </div>
                        ) : null}
                      </CardHeader>
                    </Card>
                  );
                })}
              </div>

              <div className="grid gap-4 lg:grid-cols-7">
                <Card className="lg:col-span-4">
                  <CardHeader>
                    <CardTitle>{chartTitle}</CardTitle>
                    <CardAction>
                      <span className="text-sm text-muted-foreground">
                        {dashboard.chartYear ?? new Date().getFullYear()}
                      </span>
                    </CardAction>
                  </CardHeader>
                  <CardContent>
                    <div>
                      <div
                        role="img"
                        aria-label={formatMessage(t.chartPeriodsLabel, {
                          title: chartTitle,
                          count: points.length,
                        })}
                        className="flex h-40 items-end gap-2 border-b border-border"
                      >
                        {points.map((point, index) => {
                          const step =
                            rampSteps[Math.min(rampSteps.length - 1, Math.floor((index / Math.max(points.length, 1)) * rampSteps.length))];
                          return (
                            <div
                              key={`${point.label}-${index}`}
                              aria-hidden="true"
                              title={`${point.label}: ${point.value}`}
                              className={`flex-1 rounded-t-md ${step ?? "bg-primary"}`}
                              style={{
                                height: `${Math.max(4, Math.min(100, (point.value / max) * 100))}%`,
                              }}
                            />
                          );
                        })}
                      </div>
                      <div aria-hidden="true" className="mt-2 flex gap-2">
                        {points.map((point, index) => (
                          <span
                            key={`${point.label}-${index}`}
                            className="flex-1 text-center text-xs text-muted-foreground"
                          >
                            {point.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="lg:col-span-3">
                  <CardHeader>
                    <CardTitle>{t.activityTitle}</CardTitle>
                    {onActivityViewAll ? (
                      <CardAction>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-auto px-2 py-1"
                          onClick={onActivityViewAll}
                        >
                          {t.viewAll}
                        </Button>
                      </CardAction>
                    ) : null}
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-72 pr-3">
                    <ul className="grid gap-3">
                      {dashboard.activity.map((item) => (
                        <li key={item.id} className="flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className={`mt-2 size-2 shrink-0 rounded-full ${toneDots[item.tone ?? "muted"]}`}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium">{item.title}</p>
                            <p className="text-xs text-muted-foreground">{item.meta}</p>
                          </div>
                          {item.time ? (
                            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                              {item.time}
                            </span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </div>

              {dashboard.invoices && dashboard.invoices.length > 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle>{t.invoicesTitle}</CardTitle>
                    <CardAction>
                      <span className="text-sm text-muted-foreground">
                        {formatMessage(t.recentInvoices, { count: dashboard.invoices.length })}
                      </span>
                    </CardAction>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t.tableInvoice}</TableHead>
                          <TableHead>{t.tableCustomer}</TableHead>
                          <TableHead>{t.tableStatus}</TableHead>
                          <TableHead>{t.tableDate}</TableHead>
                          <TableHead className="text-right">{t.tableAmount}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {dashboard.invoices.map((invoice) => (
                          <TableRow key={invoice.id}>
                            <TableCell className="font-mono text-sm">{invoice.label}</TableCell>
                            <TableCell>{invoice.customer}</TableCell>
                            <TableCell>
                              <Badge
                                variant={invoiceStatusVariants[invoice.status]}
                                className="rounded-full"
                              >
                                {invoice.status === "Pagada"
                                  ? t.statusPaid
                                  : invoice.status === "Pendiente"
                                    ? t.statusPending
                                    : t.statusOverdue}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">{invoice.date}</TableCell>
                            <TableCell className="text-right font-mono tabular-nums">
                              {invoice.amount}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              ) : null}
            </div>
          );
        }}
      </DataState>
    </PageContainer>
  );
}
