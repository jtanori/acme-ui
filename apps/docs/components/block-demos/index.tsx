"use client";

import * as React from "react";
import {
  Bell,
  Check,
  ChevronRight,
  FolderPlus,
  Plus,
  Search,
  Settings,
  Trash2,
  User,
  LayoutDashboard,
  Users,
  FileText,
  Inbox,
  ArrowLeft,
} from "lucide-react";

import { DataState } from "@/components/ui/data-state";
import { ErrorState } from "@/components/ui/error-state";
import { Empty, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  PageContainer,
  PageDescription,
  PageHeader,
  PageTitle,
} from "@/components/ui/page";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  MOCK_ACTIVITIES,
  MOCK_CUSTOMERS,
  MOCK_KPIS,
  MOCK_MESSAGES,
  MOCK_SETTINGS,
} from "@/lib/mock-data";

type Status = "pending" | "error" | "success";

function StatusControls({ status, setStatus }: { status: Status; setStatus: (s: Status) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {(["success", "pending", "error"] as const).map((s) => (
        <Button
          key={s}
          size="sm"
          variant={status === s ? "default" : "outline"}
          onClick={() => setStatus(s)}
          className="text-xs capitalize"
        >
          {s === "pending" ? "loading" : s}
        </Button>
      ))}
    </div>
  );
}

/* ── Dashboard ─────────────────────────────────────────────────────────── */
function DashboardDemo() {
  const [status, setStatus] = React.useState<Status>("success");
  const series = [40, 65, 50, 80, 60, 90, 72];
  const chartColors = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"];
  return (
    <div className="grid gap-4">
      <StatusControls status={status} setStatus={setStatus} />
      <DataState
        status={status}
        data={status === "success" ? MOCK_KPIS : undefined}
        onRetry={() => setStatus("success")}
        loading={
          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
            </div>
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        }
        isEmpty={() => false}
      >
        {(kpis) => (
          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {kpis.map((kpi) => (
                <Card key={kpi.id}>
                  <CardHeader>
                    <CardDescription>{kpi.label}</CardDescription>
                    <CardTitle className="text-2xl tabular-nums">{kpi.value}</CardTitle>
                    <Badge variant={kpi.delta >= 0 ? "success" : "destructive"} className="w-fit">
                      {kpi.delta >= 0 ? "+" : ""}{kpi.delta}%
                    </Badge>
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
                  <div className="flex h-32 items-end gap-2">
                    {series.map((v, i) => (
                      <div
                        key={i}
                        className={`flex-1 rounded-t-sm ${chartColors[i % chartColors.length]}`}
                        style={{ height: `${v}%` }}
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
                  <ul className="grid gap-2 text-sm">
                    {MOCK_ACTIVITIES.slice(0, 5).map((a) => (
                      <li key={a.id}>
                        <p className="font-medium">{a.user}</p>
                        <p className="text-xs text-muted-foreground">{a.action} {a.target} · {a.timestamp}</p>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </DataState>
    </div>
  );
}

/* ── CRUD ──────────────────────────────────────────────────────────────── */
function CrudDemo() {
  const [status, setStatus] = React.useState<Status>("success");
  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState<Set<string>>(new Set());

  const filtered = MOCK_CUSTOMERS.filter((c) =>
    `${c.name} ${c.email}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusControls status={status} setStatus={setStatus} />
        <Button size="sm"><Plus className="size-4" /> Invitar</Button>
      </div>
      <div className="flex items-center gap-2">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar clientes…"
          className="max-w-xs"
        />
      </div>
      {status === "error" ? (
        <div className="rounded-xl border border-border p-4">
          <ErrorState onRetry={() => setStatus("success")} />
        </div>
      ) : status === "pending" ? (
        <div className="grid gap-2 rounded-xl border border-border p-4">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="h-4 w-6" />
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Empty className="border-dashed">
          <EmptyMedia variant="icon"><Search className="size-5" /></EmptyMedia>
          <EmptyTitle>Sin resultados</EmptyTitle>
          <EmptyDescription>No hay clientes para «{query}».</EmptyDescription>
          <EmptyContent>
            <Button size="sm" variant="outline" onClick={() => setQuery("")}>Limpiar filtros</Button>
          </EmptyContent>
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10"> </TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Importe</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.slice(0, 8).map((c) => (
              <TableRow key={c.id} data-state={selected.has(c.id) ? "selected" : undefined}>
                <TableCell>
                  <Checkbox
                    checked={selected.has(c.id)}
                    onCheckedChange={(v) => {
                      setSelected((prev) => {
                        const next = new Set(prev);
                        if (v) next.add(c.id);
                        else next.delete(c.id);
                        return next;
                      });
                    }}
                    aria-label={`Seleccionar ${c.name}`}
                  />
                </TableCell>
                <TableCell>
                  <p className="font-medium">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.email}</p>
                </TableCell>
                <TableCell>
                  <Badge variant={c.status === "active" ? "success" : c.status === "pending" ? "warning" : "destructive"}>
                    {c.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-mono text-xs">{c.amount}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {selected.size > 0 && (
        <div className="flex items-center gap-2 rounded-lg border border-border bg-popover px-3 py-2 text-sm shadow-md">
          <span>{selected.size} seleccionados</span>
          <Button size="sm" variant="destructive" onClick={() => setSelected(new Set())}>
            <Trash2 className="size-4" /> Eliminar
          </Button>
        </div>
      )}
    </div>
  );
}

/* ── Empty First ───────────────────────────────────────────────────────── */
function EmptyFirstDemo() {
  const [projects, setProjects] = React.useState<Array<{ id: string; name: string }>>([]);
  return (
    <div className="grid min-h-64 place-items-center">
      {projects.length === 0 ? (
        <Empty className="max-w-md">
          <EmptyMedia variant="icon"><FolderPlus className="size-5" /></EmptyMedia>
          <EmptyTitle>Crea tu primer proyecto</EmptyTitle>
          <EmptyDescription>
            Los proyectos agrupan tareas, documentos y conversaciones de tu equipo.
          </EmptyDescription>
          <EmptyContent>
            <Button size="sm" onClick={() => setProjects([{ id: "p1", name: "Mi primer proyecto" }])}>
              <Plus className="size-4" /> Nuevo proyecto
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="w-full max-w-md space-y-3">
          {projects.map((p) => (
            <Card key={p.id}>
              <CardHeader>
                <CardTitle className="text-base">{p.name}</CardTitle>
                <CardDescription>Proyecto creado hace un momento.</CardDescription>
              </CardHeader>
            </Card>
          ))}
          <Button size="sm" variant="outline" onClick={() => setProjects([])}>
            Volver al estado vacío
          </Button>
        </div>
      )}
    </div>
  );
}

/* ── Master Detail ─────────────────────────────────────────────────────── */
function MasterDetailDemo() {
  const [query, setQuery] = React.useState("");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const filtered = MOCK_MESSAGES.filter((m) =>
    `${m.sender} ${m.subject} ${m.preview}`.toLowerCase().includes(query.toLowerCase())
  );
  const selected = filtered.find((m) => m.id === selectedId) ?? MOCK_MESSAGES.find((m) => m.id === selectedId);

  return (
    <div className="grid min-h-72 gap-4 md:grid-cols-[16rem_1fr]">
      <div className="grid content-start gap-2">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar mensajes…"
          aria-label="Buscar mensajes"
        />
        <div className="grid gap-1">
          {filtered.length === 0 ? (
            <Empty className="border-0 p-4">
              <EmptyTitle className="text-sm">Sin resultados</EmptyTitle>
              <EmptyContent>
                <Button size="sm" variant="outline" onClick={() => setQuery("")}>Limpiar búsqueda</Button>
              </EmptyContent>
            </Empty>
          ) : (
            filtered.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedId(m.id)}
                aria-pressed={m.id === selectedId}
                className={`rounded-md p-2 text-left text-sm transition-colors hover:bg-accent ${
                  m.id === selectedId ? "bg-accent font-medium" : ""
                }`}
              >
                <span className="block truncate font-medium">{m.sender}</span>
                <span className="block truncate text-xs text-muted-foreground">{m.subject}</span>
              </button>
            ))
          )}
        </div>
      </div>
      <div className="min-w-0 rounded-lg border border-border p-4">
        {selected ? (
          <div className="grid gap-2">
            <h4 className="font-semibold">{selected.subject}</h4>
            <p className="text-xs text-muted-foreground">{selected.sender} · {selected.date}</p>
            <p className="text-sm">{selected.body}</p>
          </div>
        ) : (
          <div className="grid h-full place-items-center">
            <Empty className="border-0">
              <EmptyTitle className="text-sm">Selecciona un elemento</EmptyTitle>
              <EmptyDescription>Elige un mensaje de la lista para ver su detalle.</EmptyDescription>
            </Empty>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Three Column ──────────────────────────────────────────────────────── */
function ThreeColumnDemo() {
  const [selectedId, setSelectedId] = React.useState<string>(MOCK_MESSAGES[0].id);
  const selected = MOCK_MESSAGES.find((m) => m.id === selectedId) ?? MOCK_MESSAGES[0];

  return (
    <div className="grid min-h-72 gap-4 lg:grid-cols-[12rem_1fr_12rem]">
      <div className="grid content-start gap-1">
        {MOCK_MESSAGES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setSelectedId(m.id)}
            className={`rounded-md p-2 text-left text-sm transition-colors hover:bg-accent ${
              m.id === selectedId ? "bg-accent font-medium" : ""
            }`}
          >
            <span className="block truncate">{m.sender}</span>
            <span className="block truncate text-xs text-muted-foreground">{m.subject}</span>
          </button>
        ))}
      </div>
      <div className="min-w-0 rounded-lg border border-border p-4">
        <h4 className="font-semibold">{selected.subject}</h4>
        <p className="mt-1 text-xs text-muted-foreground">{selected.sender} · {selected.date}</p>
        <p className="mt-3 text-sm">{selected.body}</p>
      </div>
      <div className="hidden rounded-lg border border-border p-4 lg:block">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Recursos</p>
        <ul className="mt-2 grid gap-1 text-xs">
          {selected.attachments.length > 0 ? (
            selected.attachments.map((a) => <li key={a} className="rounded bg-muted px-2 py-1 font-mono">{a}</li>)
          ) : (
            <li className="text-muted-foreground">Sin adjuntos</li>
          )}
        </ul>
        <div className="mt-3 flex flex-wrap gap-1">
          {selected.tags.map((t) => <Badge key={t} variant="secondary">{t}</Badge>)}
        </div>
      </div>
    </div>
  );
}

/* ── Settings ──────────────────────────────────────────────────────────── */
function SettingsDemo() {
  const [values, setValues] = React.useState({
    name: MOCK_SETTINGS.organizationName,
    email: MOCK_SETTINGS.billingEmail,
    notifications: MOCK_SETTINGS.apiNotifications,
  });
  const [saved, setSaved] = React.useState(values);
  const [saving, setSaving] = React.useState(false);
  const dirty = values.name !== saved.name || values.email !== saved.email || values.notifications !== saved.notifications;

  return (
    <div className="grid gap-4">
      <Card>
        <CardHeader>
          <CardTitle>General</CardTitle>
          <CardDescription>Nombre, email y notificaciones de la organización.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <FormField label="Nombre" required>
            <Input value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} />
          </FormField>
          <FormField label="Email de facturación">
            <Input type="email" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} />
          </FormField>
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={values.notifications} onCheckedChange={(v) => setValues({ ...values, notifications: v })} />
            Notificaciones de API
          </label>
        </CardContent>
      </Card>

      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle className="text-destructive">Zona de peligro</CardTitle>
          <CardDescription>Eliminar la organización es irreversible.</CardDescription>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">Eliminar organización</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Eliminar organización?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta acción es irreversible. Se eliminarán todos los proyectos y datos asociados.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction variant="destructive">Eliminar definitivamente</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>

      {dirty && (
        <div className="sticky bottom-0 flex items-center justify-end gap-2 rounded-lg border border-border bg-background/80 px-4 py-2 backdrop-blur-sm">
          <span className="mr-auto text-sm text-muted-foreground">Cambios sin guardar</span>
          <Button variant="ghost" size="sm" onClick={() => setValues(saved)}>Descartar</Button>
          <Button
            size="sm"
            loading={saving}
            onClick={() => {
              setSaving(true);
              setTimeout(() => {
                setSaved(values);
                setSaving(false);
              }, 900);
            }}
          >
            Guardar cambios
          </Button>
        </div>
      )}
    </div>
  );
}

/* ── Auth ──────────────────────────────────────────────────────────────── */
function AuthDemo() {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [errors, setErrors] = React.useState<{ email?: string; password?: string }>({});

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!email.includes("@")) next.email = "Introduce un email válido.";
    if (password.length < 6) next.password = "La contraseña debe tener al menos 6 caracteres.";
    setErrors(next);
    if (Object.keys(next).length === 0) {
      setPending(true);
      setTimeout(() => setPending(false), 1200);
    }
  }

  return (
    <div className="grid min-h-72 place-items-center">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Bienvenido de nuevo</CardTitle>
          <CardDescription>Introduce tus credenciales para continuar.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="grid gap-4">
            <FormField label="Email" error={errors.email} required>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </FormField>
            <FormField label="Contraseña" error={errors.password} required>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            </FormField>
            <Button type="submit" className="w-full" loading={pending}>
              Entrar
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

/* ── Shell ─────────────────────────────────────────────────────────────── */
function ShellDemo() {
  const navItems = [
    { title: "Panel", icon: LayoutDashboard, active: true },
    { title: "Usuarios", icon: Users, active: false },
    { title: "Documentos", icon: FileText, active: false },
  ];
  return (
    <div className="h-72 w-full overflow-hidden rounded-xl border border-border">
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader>
            <div className="size-5 rounded-md bg-primary" />
            <span className="text-sm font-semibold">Acme</span>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>General</SidebarGroupLabel>
              <SidebarMenu>
                {navItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton isActive={item.active}>
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <div className="flex items-center gap-2 border-b border-border px-4 py-2">
            <SidebarTrigger />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem><BreadcrumbLink href="#">Panel</BreadcrumbLink></BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem><BreadcrumbPage>Inicio</BreadcrumbPage></BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <div className="p-4 text-sm text-muted-foreground">
            El shell fija el layout (h-svh + overflow-hidden) y solo el main hace scroll (R27).
          </div>
        </SidebarInset>
      </SidebarProvider>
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
};

export function BlockDemoContent({ name }: { name: string }) {
  const Demo = BLOCK_DEMOS[name] ?? DashboardDemo;
  return <Demo />;
}

export function hasBlockDemo(name: string): boolean {
  return name in BLOCK_DEMOS;
}
