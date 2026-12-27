"use client";

import * as React from "react";
import { Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Calendar,
  Check,
  CheckCheck,
  Code2,
  Download,
  FileText,
  Globe,
  Info,
  Mail,
  Paperclip,
  Send,
  Upload,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Empty, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

import { ShellLayout } from "@/components/blocks/shell/layout";
import {
  DashboardBlock,
  type DashboardData,
} from "@/components/blocks/dashboard/page";
import { UsersTable } from "@/components/blocks/crud/users-table";
import { MasterDetailBlock } from "@/components/blocks/master-detail/page";
import { ThreeColumnBlock } from "@/components/blocks/three-column/page";
import { SettingsBlock } from "@/components/blocks/settings/page";
import { AuthBlock } from "@/components/blocks/auth/page";
import { EmptyFirstPage } from "@/components/blocks/empty-first/page";
import { NavbarBlock } from "@/components/blocks/navbar/page";
import { AppHeaderBlock } from "@/components/blocks/header/page";
import { FooterBlock } from "@/components/blocks/footer/page";

import {
  MOCK_CONVERSATION_RESOURCES,
  MOCK_CONVERSATIONS,
  MOCK_DASHBOARD_ACTIVITY,
  MOCK_DASHBOARD_INVOICES,
  MOCK_DASHBOARD_KPIS,
  MOCK_DASHBOARD_SERIES,
  MOCK_FIRST_PROJECT,
  MOCK_INVOICE_DETAILS,
  MOCK_INVOICES,
  MOCK_SETTINGS_VALUES,
  MOCK_THREADS,
  type MockInvoice,
  type MockThreadMessage,
} from "@/lib/mock-data";

type Status = "pending" | "error" | "success";

/**
 * Docs-only state switcher (success / loading / error), de-emphasized in a
 * slim bar above the block chrome. Retained per §17.11 where the block
 * exposes `status`.
 */
function StatusControls({
  status,
  setStatus,
}: {
  status: Status;
  setStatus: (s: Status) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Estado del demo">
      {(
        [
          ["success", "success"],
          ["pending", "loading"],
          ["error", "error"],
        ] as const
      ).map(([value, label]) => (
        <Button
          key={value}
          size="sm"
          variant={status === value ? "default" : "ghost"}
          onClick={() => setStatus(value)}
          className="h-7 px-2 text-xs"
          aria-pressed={status === value}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}

/** Popover note for no-go / demo-only elements (§7.5 achievability rule). */
function DemoNote({ children }: { children: React.ReactNode }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 gap-2 px-2 text-xs text-muted-foreground"
        >
          <Info aria-hidden="true" className="size-4" />
          Nota de demo
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 text-sm leading-relaxed">
        {children}
      </PopoverContent>
    </Popover>
  );
}

/**
 * Demo controls bar. Render it as a child of the block's content column
 * (`ShellLayout` children), never stacked *above* the shell: the block's
 * sidebar is `fixed inset-y-0 h-svh`, so a bar outside the shell both
 * overflows the iframe by its own height and ends up painted behind the
 * sidebar (#105).
 */
function DemoBar({
  status,
  setStatus,
  note,
}: {
  status?: Status;
  setStatus?: (s: Status) => void;
  note?: React.ReactNode;
}) {
  return (
    <div
      data-slot="demo-bar"
      className="sticky top-0 z-(--z-sticky) flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-background/90 px-3 py-2 backdrop-blur-sm"
    >
      {status && setStatus ? (
        <StatusControls status={status} setStatus={setStatus} />
      ) : (
        <span className="text-xs text-muted-foreground">Demo · registry block</span>
      )}
      {note}
    </div>
  );
}

const searchIconNote = (
  <>
    <p className="font-medium">Icono de búsqueda (composición)</p>
    <p className="mt-1 text-muted-foreground">
      El icono leading del buscador es composición por wrapper. El adornment
      idiomático (`InputGroup`) llega con el follow-up #77; hasta entonces el
      block lo resuelve así, igual que en CRUD.
    </p>
  </>
);

/* ── Shell ─────────────────────────────────────────────────────────────── */
function ShellDemo() {
  return (
    <ShellLayout
      headerProps={{
        breadcrumbs: [{ label: "Inicio", href: "#" }, { label: "Panel" }],
      }}
    >
      <div className="grid flex-1 place-items-center p-6">
        <p className="max-w-md text-center text-sm text-muted-foreground">
          El shell fija el layout (h-svh + overflow-hidden) y solo el main hace scroll (R27).
        </p>
      </div>
    </ShellLayout>
  );
}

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
      };
    }),
    series: MOCK_DASHBOARD_SERIES,
    activity: MOCK_DASHBOARD_ACTIVITY,
    invoices: MOCK_DASHBOARD_INVOICES,
  };

  return (
    <ShellLayout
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

/* ── Empty-first (+ checklist composition, §17.10) ─────────────────────── */
function SetupChecklistComposition() {
  const steps = [
    {
      title: "Crea tu primer proyecto",
      description: "Todo equipo empieza con un proyecto.",
      state: "done" as const,
    },
    {
      title: "Invita a tu equipo",
      description: "Suma miembros para colaborar desde el día uno.",
      state: "current" as const,
    },
    {
      title: "Conecta tus herramientas",
      description: "Importa tareas o integra tu calendario.",
      state: "pending" as const,
    },
  ];

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="text-lg font-semibold">Configura tu espacio</h3>
        <Badge variant="secondary" className="rounded-full tabular-nums">
          1 de 3
        </Badge>
      </div>
      <div
        role="progressbar"
        aria-valuenow={1}
        aria-valuemin={0}
        aria-valuemax={3}
        aria-label="Progreso de configuración"
        className="h-2 overflow-hidden rounded-full bg-muted"
      >
        <div className="h-full w-1/3 rounded-full bg-primary" />
      </div>

      <Card>
        <CardContent className="p-0">
          <ul className="divide-y">
            {steps.map((step, index) => (
              <li key={step.title} className="flex items-center gap-3 px-4 py-3">
                {step.state === "done" ? (
                  <span
                    aria-hidden="true"
                    className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
                  >
                    <Check className="size-4" />
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className={`flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium ${
                      step.state === "current"
                        ? "border-primary text-primary"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    {index + 1}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{step.title}</p>
                  <p className="text-xs text-muted-foreground">{step.description}</p>
                </div>
                {step.state === "done" ? (
                  <Badge variant="successSoft">Completado</Badge>
                ) : step.state === "current" ? (
                  <Button type="button" size="sm">
                    Crear proyecto
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Empty className="border-dashed">
        <EmptyMedia variant="icon">
          <Upload className="size-5" />
        </EmptyMedia>
        <EmptyTitle>Importa tus proyectos</EmptyTitle>
        <EmptyDescription>
          Trae proyectos existentes desde un CSV o tu herramienta anterior.
        </EmptyDescription>
        <EmptyContent>
          <Button type="button" variant="outline" size="sm">
            Importar CSV
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  );
}

function EmptyFirstDemo() {
  const [status, setStatus] = React.useState<Status>("success");
  const [projects, setProjects] = React.useState<typeof MOCK_FIRST_PROJECT[]>([]);

  return (
    <ShellLayout
      headerProps={{
        breadcrumbs: [{ label: "Inicio", href: "#" }, { label: "Proyectos" }],
      }}
    >
      <DemoBar
        status={status}
        setStatus={setStatus}
        note={
          <DemoNote>
            <p className="font-medium">Composición de ejemplo — no es el arquetipo</p>
            <p className="mt-1 text-muted-foreground">
              La checklist de setup ("Configura tu espacio") es una composición
              de demo con primitivos existentes (progreso + pasos + Empty
              dashed). El arquetipo empty-first de la SPEC es el estado vacío
              del block de arriba; no se añadió un arquetipo nuevo.
            </p>
          </DemoNote>
        }
      />
      <EmptyFirstPage
        projects={projects}
        status={status}
        onRetry={() => setStatus("success")}
        onCreate={() => setProjects([MOCK_FIRST_PROJECT])}
      />
      <div className="mx-auto w-full max-w-3xl px-6 pb-10">
        <SetupChecklistComposition />
      </div>
    </ShellLayout>
  );
}

/* ── Master-detail (invoice composition + ?id= wiring) ─────────────────── */
const invoiceBadgeVariants: Record<
  MockInvoice["status"],
  React.ComponentProps<typeof Badge>["variant"]
> = {
  Pagada: "success",
  Pendiente: "warning",
  Vencida: "destructive",
};

function InvoiceDetail({ invoice }: { invoice: MockInvoice }) {
  const detail = MOCK_INVOICE_DETAILS[invoice.id] ?? {
    billTo: { name: invoice.client, email: invoice.email, address: "—" },
    issued: "—",
    due: invoice.due,
    lines: [
      {
        description: "Servicios profesionales",
        qty: 1,
        unitPrice: invoice.amount,
        total: invoice.amount,
      },
    ],
    subtotal: invoice.amount,
    tax: "Incluido",
    total: invoice.amount,
    timeline: [
      { title: "Factura creada", detail: invoice.code, time: invoice.due },
    ],
  };

  const timelineIcons = [FileText, Send, Check];

  return (
    <div className="grid max-w-3xl gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-mono text-lg font-semibold">{invoice.code}</h3>
        <Badge variant={invoiceBadgeVariants[invoice.status]} className="rounded-full">
          {invoice.status}
        </Badge>
        <div className="ml-auto flex gap-2">
          <Button type="button" variant="outline" size="sm">
            <Download aria-hidden="true" className="size-4" />
            Descargar
          </Button>
          <Button type="button" size="sm">
            <Send aria-hidden="true" className="size-4" />
            Enviar
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Facturado a</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="min-w-0 flex-1">
              <p className="font-medium">{detail.billTo.name}</p>
              <p className="text-sm text-muted-foreground">{detail.billTo.email}</p>
              <p className="text-xs text-muted-foreground">{detail.billTo.address}</p>
            </div>
            <Separator orientation="vertical" className="hidden sm:block" />
            <div className="grid shrink-0 gap-2">
              <div>
                <p className="text-xs text-muted-foreground">Emisión</p>
                <p className="text-sm">{detail.issued}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Vencimiento</p>
                <p className="text-sm">{detail.due}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Conceptos</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Concepto</TableHead>
                <TableHead className="text-right">Cant.</TableHead>
                <TableHead className="text-right">Precio</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {detail.lines.map((line) => (
                <TableRow key={line.description}>
                  <TableCell>{line.description}</TableCell>
                  <TableCell className="text-right tabular-nums">{line.qty}</TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {line.unitPrice}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">{line.total}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="ml-auto mt-4 w-full max-w-56 space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-mono tabular-nums">{detail.subtotal}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">IVA</span>
              <span className="font-mono tabular-nums">{detail.tax}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-2 font-semibold">
              <span>Total</span>
              <span className="font-mono tabular-nums">{detail.total}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Actividad</CardTitle>
        </CardHeader>
        <CardContent>
          <ol>
            {detail.timeline.map((event, index) => {
              const Icon = timelineIcons[index % timelineIcons.length];
              const isLast = index === detail.timeline.length - 1;
              return (
                <li key={`${event.title}-${index}`} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full border bg-background [&_svg]:size-4">
                      <Icon aria-hidden="true" />
                    </span>
                    {!isLast ? <span aria-hidden="true" className="my-1 w-px flex-1 bg-border" /> : null}
                  </div>
                  <div className="min-w-0 flex-1 pb-4">
                    <p className="text-sm font-medium">{event.title}</p>
                    <p className="text-xs text-muted-foreground">{event.detail}</p>
                    <p className="font-mono text-xs text-muted-foreground">{event.time}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}

function MasterDetailDemoInner() {
  const [status, setStatus] = React.useState<Status>("success");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedId = searchParams.get("id") ?? MOCK_INVOICES[0].id;

  const select = (item: MockInvoice) => {
    const next = new URLSearchParams(searchParams.toString());
    next.set("id", item.id);
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  return (
    <ShellLayout
      headerProps={{
        breadcrumbs: [{ label: "Inicio", href: "#" }, { label: "Facturas" }],
      }}
    >
      <DemoBar status={status} setStatus={setStatus} note={<DemoNote>{searchIconNote}</DemoNote>} />
      <MasterDetailBlock
        items={MOCK_INVOICES}
        status={status}
        onRetry={() => setStatus("success")}
        selectedId={selectedId}
        onSelect={select}
        listTitle="Facturas"
        renderItem={(item) => (
          <div className="flex w-full flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-sm">{item.code}</span>
              <Badge variant={invoiceBadgeVariants[item.status]} className="rounded-full">
                {item.status}
              </Badge>
            </div>
            <span className="font-medium">{item.client}</span>
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="truncate">{item.meta}</span>
              <span className="font-mono tabular-nums">{item.amount}</span>
            </div>
          </div>
        )}
        renderDetail={(item) => <InvoiceDetail invoice={item} />}
      />
    </ShellLayout>
  );
}

function MasterDetailDemo() {
  return (
    <Suspense fallback={null}>
      <MasterDetailDemoInner />
    </Suspense>
  );
}

/* ── Three-column (messaging composition) ──────────────────────────────── */
function ThreeColumnDemo() {
  const [selectedId, setSelectedId] = React.useState(MOCK_CONVERSATIONS[0].id);
  const [threads, setThreads] = React.useState<Record<string, MockThreadMessage[]>>(MOCK_THREADS);
  const [draft, setDraft] = React.useState("");

  const selected =
    MOCK_CONVERSATIONS.find((c) => c.id === selectedId) ?? MOCK_CONVERSATIONS[0];
  const thread = threads[selected.id] ?? [];
  const resources = MOCK_CONVERSATION_RESOURCES[selected.id];

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setThreads((prev) => ({
      ...prev,
      [selected.id]: [
        ...(prev[selected.id] ?? []),
        { id: `m-${Date.now()}`, from: "me" as const, text, time: "Ahora", read: true },
      ],
    }));
    setDraft("");
  };

  return (
    <ShellLayout
      defaultOpen={false}
      headerProps={{
        breadcrumbs: [{ label: "Inicio", href: "#" }, { label: "Mensajes" }],
      }}
    >
      <ThreeColumnBlock
        items={MOCK_CONVERSATIONS}
        selectedId={selected.id}
        onSelect={(item) => setSelectedId(item.id)}
        listTitle="Mensajes"
        renderItem={(item) => (
          <div className="flex w-full items-center gap-3">
            <Avatar aria-hidden="true">
              <AvatarFallback>{item.initials}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate font-medium">{item.name}</span>
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                  {item.time}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="truncate text-xs text-muted-foreground">{item.preview}</span>
                {item.unread ? (
                  <span
                    aria-label="Sin leer"
                    className="size-2 shrink-0 rounded-full bg-primary"
                  />
                ) : null}
              </div>
            </div>
          </div>
        )}
        renderDetail={(conv) => {
          const convThread = threads[conv.id] ?? [];
          return (
            <div className="flex h-full flex-col">
              <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                <Avatar aria-hidden="true">
                  <AvatarFallback>{conv.initials}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate font-medium">{conv.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {MOCK_CONVERSATION_RESOURCES[conv.id]?.company ?? conv.meta}
                  </p>
                </div>
              </div>

              <div className="min-h-0 flex-1 space-y-3 overflow-auto p-4">
                <div className="flex justify-center">
                  <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
                    Hoy
                  </span>
                </div>
                {convThread.map((message) =>
                  message.from === "them" ? (
                    <div key={message.id} className="flex max-w-[80%] items-start gap-2">
                      <Avatar aria-hidden="true" className="size-7">
                        <AvatarFallback className="text-xs">{conv.initials}</AvatarFallback>
                      </Avatar>
                      <div className="rounded-lg border bg-card px-3 py-2">
                        <p className="text-sm">{message.text}</p>
                        <p className="mt-1 text-right text-xs text-muted-foreground tabular-nums">
                          {message.time}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div key={message.id} className="ml-auto flex max-w-[80%] flex-col items-end">
                      <div className="rounded-lg bg-accent px-3 py-2 text-accent-foreground">
                        <p className="text-sm">{message.text}</p>
                        <p className="mt-1 flex items-center justify-end gap-1 text-xs text-muted-foreground tabular-nums">
                          {message.time}
                          {message.read ? (
                            <CheckCheck
                              aria-label="Leído"
                              className="size-4 shrink-0 text-primary"
                            />
                          ) : null}
                        </p>
                      </div>
                    </div>
                  ),
                )}
                {convThread.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Todavía no hay mensajes en esta conversación.
                  </p>
                ) : null}
              </div>

              <div className="flex items-center gap-2 border-t border-border p-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="px-2"
                  aria-label="Adjuntar archivo"
                >
                  <Paperclip aria-hidden="true" className="size-4" />
                </Button>
                <Input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      send();
                    }
                  }}
                  placeholder="Escribe un mensaje…"
                  aria-label="Escribe un mensaje"
                  className="flex-1"
                />
                <Button type="button" size="sm" onClick={send}>
                  <Send aria-hidden="true" className="size-4" />
                  Enviar
                </Button>
              </div>
            </div>
          );
        }}
        renderResources={() => (
          <div className="grid gap-6">
            <Card>
              <CardContent className="flex flex-col items-start gap-3 pt-2">
                <Avatar className="size-12" aria-hidden="true">
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {selected.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{selected.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {resources?.company ?? selected.meta}
                  </p>
                  {resources ? (
                    <p className="text-xs text-muted-foreground">{resources.role}</p>
                  ) : null}
                </div>
                {resources && resources.tags.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {resources.tags.map((tag) => (
                      <Badge key={tag.label} variant={tag.variant} className="rounded-full">
                        {tag.label}
                      </Badge>
                    ))}
                  </div>
                ) : null}
              </CardContent>
            </Card>

            {resources ? (
              <>
                <section>
                  <h4 className="mb-2 text-sm font-medium">Adjuntos</h4>
                  <ul className="grid gap-2">
                    {resources.attachments.map((attachment) => (
                      <li key={attachment.name} className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="flex size-9 shrink-0 items-center justify-center rounded-md bg-destructive/10 text-destructive"
                        >
                          <FileText className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-mono text-xs">
                            {attachment.name}
                          </span>
                          <span className="text-xs text-muted-foreground">{attachment.size}</span>
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="px-2"
                          aria-label={`Descargar ${attachment.name}`}
                        >
                          <Download aria-hidden="true" className="size-4" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                </section>

                <section>
                  <h4 className="mb-2 text-sm font-medium">Facturas recientes</h4>
                  <ul className="grid gap-2">
                    {resources.invoices.map((invoice) => (
                      <li key={invoice.label} className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs">{invoice.label}</span>
                        <span className="flex items-center gap-2">
                          <span className="font-mono text-xs tabular-nums">{invoice.amount}</span>
                          <Badge
                            variant={invoiceBadgeVariants[invoice.status]}
                            className="rounded-full"
                          >
                            {invoice.status}
                          </Badge>
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Sin recursos para esta conversación.</p>
            )}

            <div className="grid gap-2">
              <Button type="button" variant="outline" className="justify-start">
                <Mail aria-hidden="true" className="size-4" />
                Enviar correo
              </Button>
              <Button type="button" variant="outline" className="justify-start">
                <Calendar aria-hidden="true" className="size-4" />
                Agendar llamada
              </Button>
              <Button type="button" variant="outline" className="justify-start">
                <FileText aria-hidden="true" className="size-4" />
                Crear factura
              </Button>
            </div>
          </div>
        )}
      />
    </ShellLayout>
  );
}

/* ── Settings ──────────────────────────────────────────────────────────── */
function SettingsDemo() {
  return (
    <ShellLayout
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

/* ── Auth ──────────────────────────────────────────────────────────────── */
function AuthDemo() {
  const [pending, setPending] = React.useState(false);
  const [errors, setErrors] = React.useState<{ email?: string; password?: string } | undefined>(
    undefined,
  );
  const [remember, setRemember] = React.useState(false);

  return (
    <div className="flex h-svh flex-col overflow-auto">
      <DemoBar
        note={
          <DemoNote>
            <p className="font-medium">OAuth y contraseña (no-go / FU1)</p>
            <p className="mt-1 text-muted-foreground">
              Los iconos de marca (GitHub, Google) no existen en el build de
              lucide-react: son assets del consumidor, por eso el demo usa
              iconos genéricos. El toggle de visibilidad de la contraseña
              depende de `InputGroup` (follow-up #77); hasta entonces iría
              como composición wrapper sobre el input.
            </p>
          </DemoNote>
        }
      />
      <AuthBlock
        mode="login"
        errors={errors}
        isPending={pending}
        brand={
          <span className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="flex size-8 items-center justify-center rounded-lg bg-primary font-semibold text-primary-foreground"
            >
              A
            </span>
            <span className="text-lg font-semibold">Acme</span>
          </span>
        }
        providers={[
          {
            id: "github",
            label: "GitHub",
            icon: <Code2 aria-hidden="true" className="size-4" />,
            onClick: () => {},
          },
          {
            id: "google",
            label: "Google",
            icon: <Globe aria-hidden="true" className="size-4" />,
            onClick: () => {},
          },
        ]}
        rememberMe={remember}
        onRememberMeChange={setRemember}
        onForgotPassword={() => {}}
        legal={
          <>
            Al continuar aceptas nuestros{" "}
            <a href="#" className="underline underline-offset-2">
              Términos
            </a>{" "}
            y la{" "}
            <a href="#" className="underline underline-offset-2">
              Política de privacidad
            </a>
            .
          </>
        }
        onSubmit={(values) => {
          const next: { email?: string; password?: string } = {};
          if (!values.email.includes("@")) {
            next.email = "Introduce un email válido.";
          }
          if (values.password.length < 6) {
            next.password = "La contraseña debe tener al menos 6 caracteres.";
          }
          setErrors(Object.keys(next).length > 0 ? next : undefined);
          if (Object.keys(next).length === 0) {
            setPending(true);
            setTimeout(() => setPending(false), 1200);
          }
        }}
      />
    </div>
  );
}

function NavbarDemo() {
  const [secondary, setSecondary] = React.useState(true);

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button
          type="button"
          onClick={() => setSecondary((value) => !value)}
          aria-pressed={secondary}
          className="rounded-md border border-border px-2 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {secondary ? "Ocultar CTA secundaria" : "Mostrar CTA secundaria"}
        </button>
      </div>
      <div className="overflow-hidden rounded-lg border border-border">
        <NavbarBlock
          secondaryCta={secondary ? { label: "Ver demo", href: "#demo" } : undefined}
          items={[
            {
              label: "Producto",
              links: [
                { label: "Componentes", href: "#componentes", description: "35 primitivos con contrato" },
                { label: "Bloques", href: "#bloques", description: "Pantallas completas listas" },
              ],
            },
            { label: "Precios", href: "#precios" },
          ]}
        />
      </div>
    </div>
  );
}

function HeaderDemo() {
  const [crumbPath, setCrumbPath] = React.useState<"proyectos" | "facturas">("proyectos");
  const lastCrumb = crumbPath === "proyectos" ? "Proyectos" : "Facturas";

  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-2 text-sm">
        <button
          type="button"
          onClick={() => setCrumbPath((value) => (value === "proyectos" ? "facturas" : "proyectos"))}
          className="rounded-md border border-border px-2 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Cambiar ruta
        </button>
        <span className="text-xs text-muted-foreground">Migaja actual: {lastCrumb}</span>
      </div>
      <div className="overflow-hidden rounded-lg border border-border">
        <AppHeaderBlock breadcrumbs={[{ label: "Inicio", href: "#" }, { label: lastCrumb }]} />
      </div>
    </div>
  );
}

function FooterDemo() {
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <FooterBlock
        columns={[
          { title: "Producto", links: [{ label: "Componentes", href: "#componentes" }, { label: "Bloques", href: "#bloques" }] },
          { title: "Recursos", links: [{ label: "Docs", href: "#docs" }, { label: "Tokens", href: "#tokens" }] },
          { title: "Empresa", links: [{ label: "Privacidad", href: "#privacidad" }, { label: "Contacto", href: "#contacto" }] },
        ]}
      />
    </div>
  );
}

const BLOCK_DEMOS: Record<string, React.ComponentType> = {
  shell: ShellDemo,
  crud: CrudDemo,
  "empty-first": EmptyFirstDemo,
  dashboard: DashboardDemo,
  "master-detail": MasterDetailDemo,
  "three-column": ThreeColumnDemo,
  settings: SettingsDemo,
  auth: AuthDemo,
  navbar: NavbarDemo,
  header: HeaderDemo,
  footer: FooterDemo,
};

export function BlockDemoContent({ name }: { name: string }) {
  const Demo = BLOCK_DEMOS[name] ?? DashboardDemo;
  return <Demo />;
}

export function hasBlockDemo(name: string): boolean {
  return name in BLOCK_DEMOS;
}
