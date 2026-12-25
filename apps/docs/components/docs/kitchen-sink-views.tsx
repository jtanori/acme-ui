"use client";

import * as React from "react";
import { toast } from "sonner";
import { Check, Mail, Plus, SlidersHorizontal } from "lucide-react";
import { getSemanticPairs, getTokenGroups } from "@/lib/tokens-parser";
import { formatRatio } from "@/lib/color-utils";
import { SurfaceVisualizer } from "./surface-visualizer";
import { ZIndexStack } from "./z-index-stack";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { DataState } from "@/components/ui/data-state";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const SPACING_STEPS = [1, 2, 3, 4, 6, 8, 12, 16];
const RADII = [
  { label: "sm · 6px", className: "rounded-sm" },
  { label: "md · 8px", className: "rounded-md" },
  { label: "lg · 10px", className: "rounded-lg" },
  { label: "xl · 14px", className: "rounded-xl" },
  { label: "full", className: "rounded-full" },
];
const BUTTON_VARIANTS = ["default", "destructive", "outline", "secondary", "ghost", "link"] as const;

export function FoundationsKitchenSink() {
  const tokenGroups = getTokenGroups().filter(
    (group) => group.id === "neutral" || group.id === "accent"
  );
  const semanticPairs = getSemanticPairs();

  return (
    <section className="mt-8 grid gap-10" aria-label="Kitchen sink de foundations">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Escala de color primitiva</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Primitivas OKLCH de la paleta Stitch Grupo A. Prohibidas en componentes (R1).
        </p>
        <div className="mt-4 grid gap-6">
          {tokenGroups.map((group) => (
            <div key={group.id}>
              <h3 className="text-sm font-semibold text-foreground">{group.label}</h3>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                {group.tokens.map((token) => (
                  <div
                    key={token.name}
                    className="overflow-hidden rounded-lg border border-border bg-card"
                  >
                    <div
                      className="h-12 w-full"
                      style={{ background: `var(--${token.name})` }}
                      aria-hidden="true"
                    />
                    <div className="p-2">
                      <p className="truncate font-mono text-xs text-foreground">--{token.name}</p>
                      <p className="truncate font-mono text-xs text-muted-foreground">
                        {token.light}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold tracking-tight">Grid semántico</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Cada superficie con su par -foreground obligatorio (R2) y contraste medido (R5).
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {semanticPairs.map((pair) => (
            <div
              key={pair.name}
              className="rounded-xl border border-border p-4"
              style={{
                background: `var(--${pair.name})`,
                color: `var(--${pair.foreground})`,
              }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-2xl font-semibold">Aa</span>
                <span className="font-mono text-xs">{formatRatio(pair.lightRatio)}</span>
              </div>
              <p className="mt-2 font-mono text-xs">
                --{pair.name} / --{pair.foreground}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold tracking-tight">Spacing (grid 4px)</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Escala base de 4px usada por el layout y los componentes.
        </p>
        <div className="mt-4 grid gap-2">
          {SPACING_STEPS.map((step) => (
            <div key={step} className="flex items-center gap-3">
              <span className="w-14 font-mono text-xs text-muted-foreground">{step * 4}px</span>
              <div
                className="h-3 rounded-sm bg-primary"
                style={{ width: `${step * 4}px` }}
                aria-hidden="true"
              />
              <span className="font-mono text-xs text-muted-foreground">space-{step}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold tracking-tight">Radios</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Escala semántica de radios derivada de --radius (R15).
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {RADII.map((radius) => (
            <div
              key={radius.label}
              className={`flex h-20 items-center justify-center border border-border bg-card font-mono text-xs text-muted-foreground ${radius.className}`}
            >
              {radius.label}
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold tracking-tight">Superficies 0–3</h2>
        <div className="mt-4">
          <SurfaceVisualizer />
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold tracking-tight">Jerarquía z-index</h2>
        <div className="mt-4">
          <ZIndexStack />
        </div>
      </div>
    </section>
  );
}

export function FormsActionsKitchenSink() {
  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState("editor");
  const [notify, setNotify] = React.useState(true);

  const submitInvitation = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    toast.success("Invitación enviada", {
      description: email ? `${email} recibirá acceso como ${role}.` : "Añade un correo para invitar.",
    });
  };

  return (
    <section className="mt-8 grid gap-10" aria-label="Kitchen sink de forms and actions">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Matriz de botones</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Variantes, tamaños y estado loading de Button.
        </p>
        <div className="mt-4 grid gap-3">
          {BUTTON_VARIANTS.map((variant) => (
            <div key={variant} className="flex flex-wrap items-center gap-2">
              <span className="w-24 font-mono text-xs text-muted-foreground">{variant}</span>
              <Button variant={variant} size="sm">
                Pequeño
              </Button>
              <Button variant={variant} size="default">
                Por defecto
              </Button>
              <Button variant={variant} size="lg">
                Grande
              </Button>
              <Button variant={variant} size="icon" aria-label={`Añadir (${variant})`}>
                <Plus aria-hidden="true" />
              </Button>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Button loading>Guardando…</Button>
            <Button variant="outline" disabled>
              Deshabilitado
            </Button>
          </div>
        </div>
      </div>

      <Separator />

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Controles de formulario</h2>
          <div className="mt-4 grid gap-4">
            <FormField label="Correo electrónico" hint="Usaremos este correo solo para avisos." required>
              <Input type="email" placeholder="tu@empresa.com" />
            </FormField>
            <FormField label="Mensaje" hint="Máximo 280 caracteres.">
              <Textarea placeholder="Cuéntanos en qué podemos ayudarte…" />
            </FormField>
            <div className="flex items-center gap-2">
              <Checkbox id="ks-checkbox" defaultChecked />
              <Label htmlFor="ks-checkbox">Acepto los términos del servicio</Label>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-lg border border-border p-3">
              <div>
                <Label htmlFor="ks-switch">Notificaciones por email</Label>
                <p className="text-xs text-muted-foreground">Resumen semanal de actividad</p>
              </div>
              <Switch id="ks-switch" checked={notify} onCheckedChange={setNotify} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ks-select">Rol</Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger id="ks-select" aria-label="Rol">
                  <SelectValue placeholder="Selecciona un rol" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="owner">Owner</SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                  <SelectItem value="viewer">Viewer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Invitar a un miembro</CardTitle>
            <CardDescription>
              Formulario compuesto con FormField, Input, Select y Button.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={submitInvitation}>
              <FormField label="Correo del invitado" required>
                <Input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="compañero@empresa.com"
                />
              </FormField>
              <FormField label="Rol inicial">
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger aria-label="Rol inicial">
                    <SelectValue placeholder="Selecciona un rol" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="owner">Owner</SelectItem>
                    <SelectItem value="editor">Editor</SelectItem>
                    <SelectItem value="viewer">Viewer</SelectItem>
                  </SelectContent>
                </Select>
              </FormField>
              <Button type="submit">
                <Mail aria-hidden="true" />
                Enviar invitación
              </Button>
            </form>
          </CardContent>
          <CardFooter className="text-xs text-muted-foreground">
            El invitado recibirá un enlace válido durante 7 días.
          </CardFooter>
        </Card>
      </div>

      <Separator />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Badges</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="success">Pagada</Badge>
            <Badge variant="warning">Pendiente</Badge>
            <Badge variant="destructive">Vencida</Badge>
            <Badge variant="info">Info</Badge>
          </div>
        </div>
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Spinners</h2>
          <div className="mt-3 flex items-center gap-3 text-primary">
            <Spinner className="size-4" />
            <Spinner className="size-5" />
            <Spinner className="size-6" />
            <Button loading variant="outline" size="sm">
              Cargando
            </Button>
          </div>
        </div>
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Avatares</h2>
          <div className="mt-3 flex items-center gap-2">
            <Avatar>
              <AvatarFallback>AC</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarFallback>JT</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarFallback>+3</AvatarFallback>
            </Avatar>
          </div>
        </div>
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Atajos</h2>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
            <span className="text-xs text-muted-foreground">Buscar</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function OverlaysKitchenSink() {
  const [onlyActive, setOnlyActive] = React.useState(true);
  const [onlyMine, setOnlyMine] = React.useState(false);

  const showToastStack = () => {
    toast.success("Cambios guardados");
    toast.info("Sincronización en curso");
    toast.warning("Quedan 2 revisiones pendientes");
  };

  return (
    <section className="mt-8 grid gap-10" aria-label="Kitchen sink de overlays and feedback">
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Popover de filtros</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Superficie flotante Nivel 2 con foco atrapado y cierre con Esc.
          </p>
          <div className="mt-4">
            <Popover>
              <PopoverTrigger
                className={buttonVariants({ variant: "outline" })}
              >
                <SlidersHorizontal aria-hidden="true" />
                Filtros
              </PopoverTrigger>
              <PopoverContent align="start" className="grid gap-4">
                <div className="grid gap-1">
                  <p className="text-sm font-semibold">Filtrar resultados</p>
                  <p className="text-xs text-muted-foreground">Aplica condiciones a la lista.</p>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="ks-filter-active"
                    checked={onlyActive}
                    onCheckedChange={(checked) => setOnlyActive(checked === true)}
                  />
                  <Label htmlFor="ks-filter-active">Solo activos</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="ks-filter-mine"
                    checked={onlyMine}
                    onCheckedChange={(checked) => setOnlyMine(checked === true)}
                  />
                  <Label htmlFor="ks-filter-mine">Solo míos</Label>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-3">
                  <span className="font-mono text-xs text-muted-foreground">
                    {Number(onlyActive) + Number(onlyMine)} activos
                  </span>
                  <Button size="sm">Aplicar</Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold tracking-tight">Tooltips en 4 posiciones</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Tooltip con retardo, flecha y z-tier --z-tooltip.
          </p>
          <TooltipProvider delayDuration={150}>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:max-w-sm">
              {(["top", "right", "bottom", "left"] as const).map((side) => (
                <Tooltip key={side}>
                  <TooltipTrigger className={buttonVariants({ variant: "outline" })}>
                    {side}
                  </TooltipTrigger>
                  <TooltipContent side={side}>Tooltip hacia {side}</TooltipContent>
                </Tooltip>
              ))}
            </div>
          </TooltipProvider>
        </div>
      </div>

      <Separator />

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Diálogos</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Dialog con scrim y AlertDialog para acciones destructivas.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Dialog>
              <DialogTrigger className={buttonVariants()}>Abrir diálogo</DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Editar proyecto</DialogTitle>
                  <DialogDescription>
                    Actualiza el nombre visible para todo el equipo.
                  </DialogDescription>
                </DialogHeader>
                <FormField label="Nombre del proyecto">
                  <Input defaultValue="ACME-UI" />
                </FormField>
                <DialogFooter>
                  <Button variant="outline">Cancelar</Button>
                  <Button>Guardar</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <AlertDialog>
              <AlertDialogTrigger className={buttonVariants({ variant: "destructive" })}>
                Eliminar proyecto
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Eliminar este proyecto?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta acción no se puede deshacer. Se eliminarán los datos asociados.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction>Eliminar</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold tracking-tight">Sheets</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Panel lateral con foco atrapado y cierre con Esc.
          </p>
          <div className="mt-4">
            <Sheet>
              <SheetTrigger className={buttonVariants({ variant: "outline" })}>
                Abrir sheet
              </SheetTrigger>
              <SheetContent side="right">
                <SheetHeader>
                  <SheetTitle>Detalle de factura</SheetTitle>
                  <SheetDescription>INV-0042 · Acme Technologies</SheetDescription>
                </SheetHeader>
                <div className="grid gap-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Estado</span>
                    <Badge variant="success">Pagada</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Total</span>
                    <span className="font-mono font-semibold">€2.340</span>
                  </div>
                  <Separator />
                  <p className="text-muted-foreground">
                    Los sheets reutilizan el scrim y el z-tier modal del sistema.
                  </p>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <h2 className="text-xl font-semibold tracking-tight">Pila de toasts</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Notificaciones apiladas con Sonner y tokens semánticos.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={showToastStack}>Lanzar pila de toasts</Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.error("No se pudo guardar", {
                description: "Revisa tu conexión e inténtalo de nuevo.",
              })
            }
          >
            Toast de error
          </Button>
        </div>
      </div>
    </section>
  );
}

type InvoiceStatus = "Pagada" | "Pendiente" | "Vencida";

interface Invoice {
  id: string;
  client: string;
  status: InvoiceStatus;
  amount: string;
}

const INVOICES: Invoice[] = [
  { id: "INV-0042", client: "Acme Technologies", status: "Pagada", amount: "€2.340" },
  { id: "INV-0041", client: "Vercel Inc", status: "Pendiente", amount: "€890" },
  { id: "INV-0040", client: "Globex Corporation", status: "Vencida", amount: "€1.100" },
  { id: "INV-0039", client: "Initech", status: "Pagada", amount: "€3.450" },
];

const STATUS_VARIANT: Record<InvoiceStatus, "successSoft" | "warningSoft" | "destructiveSoft"> = {
  Pagada: "successSoft",
  Pendiente: "warningSoft",
  Vencida: "destructiveSoft",
};

export function DataNavigationKitchenSink() {
  const [selected, setSelected] = React.useState<string[]>(["INV-0042"]);

  const toggleInvoice = (id: string, checked: boolean) => {
    setSelected((current) =>
      checked ? Array.from(new Set([...current, id])) : current.filter((item) => item !== id)
    );
  };

  return (
    <section className="mt-8 grid gap-10" aria-label="Kitchen sink de data and navigation">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Breadcrumbs</h2>
        <div className="mt-4">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/docs">Docs</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="/docs/components">Componentes</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Facturas</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Tabla de facturas</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Tabla con selección, badges de estado y acciones masivas.
            </p>
          </div>
          <Badge variant="secondary" className="font-mono">
            {selected.length} seleccionadas
          </Badge>
        </div>
        <div className="mt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">Sel.</TableHead>
                <TableHead>Factura</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Importe</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {INVOICES.map((invoice) => {
                const isSelected = selected.includes(invoice.id);
                return (
                  <TableRow key={invoice.id} data-state={isSelected ? "selected" : undefined}>
                    <TableCell>
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={(checked) =>
                          toggleInvoice(invoice.id, checked === true)
                        }
                        aria-label={`Seleccionar ${invoice.id}`}
                      />
                    </TableCell>
                    <TableCell className="font-mono text-xs">{invoice.id}</TableCell>
                    <TableCell>{invoice.client}</TableCell>
                    <TableCell>
                      <Badge variant={STATUS_VARIANT[invoice.status]}>{invoice.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono">{invoice.amount}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      <Separator />

      <div>
        <h2 className="text-xl font-semibold tracking-tight">Tabs</h2>
        <div className="mt-4">
          <Tabs defaultValue="resumen">
            <TabsList>
              <TabsTrigger value="resumen">Resumen</TabsTrigger>
              <TabsTrigger value="actividad">Actividad</TabsTrigger>
              <TabsTrigger value="ajustes">Ajustes</TabsTrigger>
            </TabsList>
            <TabsContent value="resumen">
              <Card>
                <CardHeader>
                  <CardTitle>Resumen de facturación</CardTitle>
                  <CardDescription>Ingresos del periodo actual.</CardDescription>
                </CardHeader>
                <CardContent className="font-mono text-2xl font-semibold">€48.230</CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="actividad">
              <Card>
                <CardHeader>
                  <CardTitle>Actividad reciente</CardTitle>
                  <CardDescription>Últimos eventos del equipo.</CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  INV-0042 marcada como pagada · hace 2 minutos
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="ajustes">
              <Card>
                <CardHeader>
                  <CardTitle>Ajustes de facturación</CardTitle>
                  <CardDescription>Preferencias de moneda e impuestos.</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center gap-2 text-sm">
                  <Check aria-hidden="true" className="size-4 text-success" />
                  Moneda: EUR
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <Separator />

      <div>
        <h2 className="text-xl font-semibold tracking-tight">Matriz de estados 2×2</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Orden canónico: pending &gt; error &gt; empty &gt; success (R19).
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pending</CardTitle>
              <CardDescription>Skeleton con geometría equivalente (R24).</CardDescription>
            </CardHeader>
            <CardContent>
              <DataState status="pending" data={null} loading={<Skeleton className="h-24 w-full" />}>
                {() => null}
              </DataState>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Error</CardTitle>
              <CardDescription>ErrorState con retry obligatorio (R20).</CardDescription>
            </CardHeader>
            <CardContent>
              <DataState status="error" data={null} onRetry={() => toast("Reintentando…")}>
                {() => null}
              </DataState>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Empty</CardTitle>
              <CardDescription>Estado vacío con CTA de creación.</CardDescription>
            </CardHeader>
            <CardContent>
              <DataState status="success" data={[]}>
                {() => null}
              </DataState>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Success</CardTitle>
              <CardDescription>Datos cargados y accionables.</CardDescription>
            </CardHeader>
            <CardContent>
              <DataState<Invoice[]> status="success" data={INVOICES.slice(0, 2)}>
                {(rows) => (
                  <ul className="grid gap-2">
                    {rows.map((row) => (
                      <li
                        key={row.id}
                        className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm"
                      >
                        <span className="font-mono text-xs">{row.id}</span>
                        <span className="truncate text-muted-foreground">{row.client}</span>
                        <Badge variant={STATUS_VARIANT[row.status]}>{row.status}</Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </DataState>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
