"use client";

import * as React from "react";
import { toast } from "sonner";
import { Check, Eye, EyeOff, Mail, MoreHorizontal, Plus, Search, Settings, SlidersHorizontal, Trash2, User } from "lucide-react";
import { getSemanticPairs, getTokenGroups } from "@/lib/tokens-parser";
import { formatRatio } from "@/lib/color-utils";
import { KITCHEN_SINK_SECTIONS, type KitchenSinkSectionMeta } from "@/lib/docs-sections";
import { SurfaceVisualizer } from "./surface-visualizer";
import { ZIndexStack } from "./z-index-stack";
import { KitchenSinkSection } from "./kitchen-sink-section";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataState } from "@/components/ui/data-state";
import { Empty, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ErrorState } from "@/components/ui/error-state";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import {
  PageActions,
  PageContainer,
  PageDescription,
  PageHeader,
  PageToolbar,
} from "@/components/ui/page";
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
const TYPE_SCALE = [
  { label: "36 · semibold", className: "text-4xl font-semibold" },
  { label: "30 · semibold", className: "text-3xl font-semibold" },
  { label: "24 · semibold", className: "text-2xl font-semibold" },
  { label: "20 · medium", className: "text-xl font-medium" },
  { label: "14 · regular", className: "text-sm" },
  { label: "12 · muted", className: "text-xs text-muted-foreground" },
];

function meta(view: keyof typeof KITCHEN_SINK_SECTIONS, index: number): KitchenSinkSectionMeta {
  const section = KITCHEN_SINK_SECTIONS[view]?.[index];
  if (!section) throw new Error(`Missing kitchen sink section ${view}[${index}]`);
  return section;
}

export function FoundationsKitchenSink() {
  const tokenGroups = getTokenGroups().filter(
    (group) => group.id === "neutral" || group.id === "accent"
  );
  const semanticPairs = getSemanticPairs();

  return (
    <div className="mt-8 grid gap-6" aria-label="Kitchen sink de foundations">
      <KitchenSinkSection {...meta("foundations", 0)}>
        <p className="text-sm text-muted-foreground">
          Primitivas OKLCH de la paleta Stitch Grupo A. Prohibidas en componentes (R1).
        </p>
        <div className="mt-4 grid gap-6">
          {tokenGroups.map((group) => (
            <div key={group.id}>
              <h3 className="text-sm font-semibold text-foreground">{group.label}</h3>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                {group.tokens.map((token) => (
                  <div key={token.name} className="overflow-hidden rounded-lg border border-border bg-card">
                    <div
                      className="h-12 w-full"
                      style={{ background: `var(--${token.name})` }}
                      aria-hidden="true"
                    />
                    <div className="p-2">
                      <p className="truncate font-mono text-xs text-foreground">--{token.name}</p>
                      <p className="truncate font-mono text-xs text-muted-foreground">{token.light}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("foundations", 1)}>
        <p className="text-sm text-muted-foreground">
          Cada superficie con su par -foreground obligatorio (R2) y contraste medido (R5).
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {semanticPairs.map((pair) => (
            <div
              key={pair.name}
              className="rounded-xl border border-border p-4"
              style={{ background: `var(--${pair.name})`, color: `var(--${pair.foreground})` }}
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
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("foundations", 2)}>
        <p className="text-sm text-muted-foreground">
          Escala tipográfica del sistema, de 36px a 12px con Inter.
        </p>
        <div className="mt-4 grid gap-3">
          {TYPE_SCALE.map((item) => (
            <div key={item.label} className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-3 last:border-0">
              <span className={item.className}>Aa Sistema de diseño</span>
              <span className="font-mono text-xs text-muted-foreground">{item.label}</span>
            </div>
          ))}
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("foundations", 3)}>
        <p className="text-sm text-muted-foreground">
          Alturas de botón alineadas con el grid: 32px (sm), 36px (default) y 40px (lg).
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button size="sm">sm · 32px</Button>
          <Button size="default">default · 36px</Button>
          <Button size="lg">lg · 40px</Button>
          <Button size="icon" aria-label="Ajustes">
            <Settings aria-hidden="true" />
          </Button>
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("foundations", 4)}>
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">
              Spacing base de 4px usado por el layout y los componentes.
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
            <p className="text-sm text-muted-foreground">
              Escala semántica de radios derivada de --radius (R15).
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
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
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("foundations", 5)}>
        <div className="grid gap-6">
          <SurfaceVisualizer />
          <ZIndexStack />
        </div>
      </KitchenSinkSection>
    </div>
  );
}

export function FormsActionsKitchenSink() {
  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState("editor");
  const [notify, setNotify] = React.useState(true);
  const [showPassword, setShowPassword] = React.useState(false);

  const submitInvitation = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    toast.success("Invitación enviada", {
      description: email ? `${email} recibirá acceso como ${role}.` : "Añade un correo para invitar.",
    });
  };

  return (
    <div className="mt-8 grid gap-6" aria-label="Kitchen sink de forms and actions">
      <KitchenSinkSection {...meta("forms-actions", 0)}>
        <p className="text-sm text-muted-foreground">
          Matriz de botones, badges, spinners, avatares y atajos de teclado.
        </p>
        <div className="mt-4 grid gap-6">
          <div className="grid gap-3">
            {BUTTON_VARIANTS.map((variant) => (
              <div key={variant} className="flex flex-wrap items-center gap-2">
                <span className="w-24 font-mono text-xs text-muted-foreground">{variant}</span>
                <Button variant={variant} size="sm">Pequeño</Button>
                <Button variant={variant} size="default">Por defecto</Button>
                <Button variant={variant} size="lg">Grande</Button>
                <Button variant={variant} size="icon" aria-label={`Añadir (${variant})`}>
                  <Plus aria-hidden="true" />
                </Button>
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <Button loading>Guardando…</Button>
              <Button variant="outline" disabled>Deshabilitado</Button>
            </div>
          </div>
          <Separator />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <h3 className="mb-3 text-sm font-semibold text-foreground">Badges</h3>
              <div className="flex flex-wrap gap-2">
                <Badge>Default</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="outline">Outline</Badge>
                <Badge variant="successSoft">Pagada</Badge>
                <Badge variant="warningSoft">Pendiente</Badge>
                <Badge variant="destructiveSoft">Vencida</Badge>
              </div>
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold text-foreground">Spinners</h3>
              <div className="flex items-center gap-3 text-primary">
                <Spinner className="size-4" />
                <Spinner className="size-5" />
                <Spinner className="size-6" />
                <Button loading variant="outline" size="sm">Cargando</Button>
              </div>
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold text-foreground">Avatares</h3>
              <div className="flex items-center gap-2">
                <Avatar><AvatarFallback>AC</AvatarFallback></Avatar>
                <Avatar><AvatarFallback>JT</AvatarFallback></Avatar>
                <Avatar><AvatarFallback>+3</AvatarFallback></Avatar>
              </div>
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold text-foreground">Atajos</h3>
              <div className="flex flex-wrap items-center gap-2">
                <Kbd>⌘</Kbd>
                <Kbd>K</Kbd>
                <span className="text-xs text-muted-foreground">Buscar</span>
              </div>
            </div>
          </div>
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("forms-actions", 1)}>
        <p className="text-sm text-muted-foreground">
          Controles de formulario y formulario compuesto de invitación.
        </p>
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          <div className="grid gap-4">
            <div className="grid gap-3">
              <InputGroup>
                <InputGroupAddon>
                  <Search aria-hidden="true" />
                </InputGroupAddon>
                <InputGroupInput
                  type="search"
                  placeholder="Buscar componentes…"
                  aria-label="Buscar componentes"
                />
                <InputGroupAddon align="end">
                  <Kbd>⌘K</Kbd>
                </InputGroupAddon>
              </InputGroup>
              <InputGroup>
                <InputGroupInput
                  type={showPassword ? "text" : "password"}
                  defaultValue="acme-ui"
                  autoComplete="current-password"
                  aria-label="Contraseña"
                />
                <InputGroupAddon align="end">
                  <InputGroupButton
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </div>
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

          <Card>
            <CardHeader>
              <CardTitle>Invitar a un miembro</CardTitle>
              <CardDescription>Formulario compuesto con FormField, Input, Select y Button.</CardDescription>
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
      </KitchenSinkSection>
    </div>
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
    <div className="mt-8 grid gap-6" aria-label="Kitchen sink de overlays and feedback">
      <KitchenSinkSection {...meta("overlays", 0)}>
        <p className="text-sm text-muted-foreground">
          Superficie flotante Nivel 2 con foco atrapado y cierre con Esc.
        </p>
        <div className="mt-4">
          <Popover>
            <PopoverTrigger className={buttonVariants({ variant: "outline" })}>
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
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("overlays", 1)}>
        <p className="text-sm text-muted-foreground">
          Tooltip con retardo, flecha y z-tier --z-tooltip en cuatro posiciones.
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
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("overlays", 2)}>
        <p className="text-sm text-muted-foreground">
          Dialog con scrim, título obligatorio y cierre seguro.
        </p>
        <div className="mt-4">
          <Dialog>
            <DialogTrigger className={buttonVariants()}>Abrir diálogo</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Editar proyecto</DialogTitle>
                <DialogDescription>Actualiza el nombre visible para todo el equipo.</DialogDescription>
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
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("overlays", 3)}>
        <p className="text-sm text-muted-foreground">
          AlertDialog para confirmaciones destructivas con foco inicial en cancelar.
        </p>
        <div className="mt-4">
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
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("overlays", 4)}>
        <p className="text-sm text-muted-foreground">
          Menú contextual Nivel 2 con etiquetas, separadores y acción destructiva.
        </p>
        <div className="mt-4">
          <DropdownMenu>
            <DropdownMenuTrigger className={buttonVariants({ variant: "outline" })}>
              <MoreHorizontal aria-hidden="true" className="size-4" />
              Acciones
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Mi cuenta</DropdownMenuLabel>
              <DropdownMenuItem><User className="size-4" /> Perfil</DropdownMenuItem>
              <DropdownMenuItem><Settings className="size-4" /> Ajustes</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive"><Trash2 className="size-4" /> Eliminar</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("overlays", 5)}>
        <p className="text-sm text-muted-foreground">
          Panel lateral con foco atrapado y cierre con Esc.
        </p>
        <div className="mt-4">
          <Sheet>
            <SheetTrigger className={buttonVariants({ variant: "outline" })}>Abrir sheet</SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Detalle de factura</SheetTitle>
                <SheetDescription>INV-0042 · Acme Technologies</SheetDescription>
              </SheetHeader>
              <div className="grid gap-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Estado</span>
                  <Badge variant="successSoft">Pagada</Badge>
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
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("overlays", 6)}>
        <p className="text-sm text-muted-foreground">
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
      </KitchenSinkSection>
    </div>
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
    <div className="mt-8 grid gap-6" aria-label="Kitchen sink de data and navigation">
      <KitchenSinkSection {...meta("data-navigation", 0)}>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink href="/docs">Docs</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbLink href="/docs/components">Componentes</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage>Facturas</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("data-navigation", 1)}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Ingresos</CardTitle>
              <CardDescription>Superficie Nivel 1</CardDescription>
            </CardHeader>
            <CardContent className="font-mono text-2xl font-semibold">€48.230</CardContent>
            <CardFooter>
              <Button variant="outline" size="sm">Ver detalle</Button>
            </CardFooter>
          </Card>
          <Card variant="interactive" tabIndex={0}>
            <CardHeader>
              <CardTitle>Proyecto activo</CardTitle>
              <CardDescription>Card interactive con hover/focus</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              12 tareas completadas · 3 miembros
            </CardContent>
            <CardFooter>
              <Button size="sm" variant="secondary">Abrir proyecto</Button>
            </CardFooter>
          </Card>
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("data-navigation", 2)}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Empty>
            <EmptyMedia variant="icon"><Mail className="size-5" /></EmptyMedia>
            <EmptyTitle>No hay mensajes</EmptyTitle>
            <EmptyDescription>Cuando recibas mensajes aparecerán aquí.</EmptyDescription>
            <EmptyContent><Button size="sm">Nuevo mensaje</Button></EmptyContent>
          </Empty>
          <Empty variant="compact">
            <EmptyMedia variant="icon"><Mail className="size-5" /></EmptyMedia>
            <div>
              <EmptyTitle>Bandeja vacía</EmptyTitle>
              <EmptyDescription>Variante compact para paneles estrechos.</EmptyDescription>
            </div>
          </Empty>
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("data-navigation", 3)}>
        <div className="grid gap-4 sm:grid-cols-2">
          <ErrorState
            title="No se pudieron cargar los datos"
            description="Comprueba tu conexión e inténtalo de nuevo."
            onRetry={() => undefined}
          />
          <ErrorState
            variant="compact"
            title="Sin conexión"
            code="ERR_TIMEOUT · req_8f2c"
            onRetry={() => undefined}
          />
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("data-navigation", 4)}>
        <p className="text-sm text-muted-foreground">
          Orden canónico: pending &gt; error &gt; empty &gt; success (R19).
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader><CardTitle className="text-base">Pending</CardTitle></CardHeader>
            <CardContent>
              <DataState status="pending" data={null} loading={<Skeleton className="h-24 w-full" />}>
                {() => null}
              </DataState>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Error</CardTitle></CardHeader>
            <CardContent>
              <DataState status="error" data={null} onRetry={() => toast("Reintentando…")}>
                {() => null}
              </DataState>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Empty</CardTitle></CardHeader>
            <CardContent>
              <DataState status="success" data={[]}>{() => null}</DataState>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Success</CardTitle></CardHeader>
            <CardContent>
              <DataState<Invoice[]> status="success" data={INVOICES.slice(0, 2)}>
                {(rows) => (
                  <ul className="grid gap-2">
                    {rows.map((row) => (
                      <li key={row.id} className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm">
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
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("data-navigation", 5)}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Tabla con selección, badges de estado y acciones masivas.
          </p>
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
                        onCheckedChange={(checked) => toggleInvoice(invoice.id, checked === true)}
                        aria-label={`Seleccionar ${invoice.id}`}
                      />
                    </TableCell>
                    <TableCell className="font-mono text-xs">{invoice.id}</TableCell>
                    <TableCell>{invoice.client}</TableCell>
                    <TableCell><Badge variant={STATUS_VARIANT[invoice.status]}>{invoice.status}</Badge></TableCell>
                    <TableCell className="text-right font-mono">{invoice.amount}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("data-navigation", 6)}>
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
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("data-navigation", 7)}>
        <div className="rounded-xl border border-border">
          <PageContainer>
            <PageHeader>
              <div>
                <div className="text-xl font-semibold tracking-tight text-foreground">Proyectos</div>
                <PageDescription>Gestiona los proyectos de tu equipo.</PageDescription>
              </div>
              <PageActions>
                <Button variant="outline" size="sm">Exportar</Button>
                <Button size="sm"><Plus className="size-4" /> Nuevo proyecto</Button>
              </PageActions>
            </PageHeader>
            <PageToolbar>
              <Input placeholder="Buscar proyectos…" className="max-w-xs" />
              <Button variant="outline" size="sm">Filtrar</Button>
            </PageToolbar>
          </PageContainer>
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("data-navigation", 8)}>
        {/* `contain: layout` makes this box the containing block for the sidebar's
            fixed panel; without it the panel escapes the card, covers the docs rail
            and takes the viewport height. overflow-hidden alone cannot clip fixed. */}
        <div
          className="h-64 w-full max-w-md overflow-hidden rounded-xl border border-border"
          style={{ contain: "layout" }}
        >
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
                    <SidebarMenuItem>
                      <SidebarMenuButton isActive>
                        <SlidersHorizontal className="size-4" />
                        <span>Panel</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                      <SidebarMenuButton>
                        <Settings className="size-4" />
                        <span>Ajustes</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroup>
              </SidebarContent>
            </Sidebar>
            <SidebarInset>
              <div className="flex h-full flex-col">
                <div className="flex h-10 items-center gap-2 border-b border-border px-3">
                  <SidebarTrigger />
                  <span className="text-xs text-muted-foreground">Panel de ejemplo</span>
                </div>
                <div className="p-4 text-sm text-muted-foreground">Contenido principal</div>
              </div>
            </SidebarInset>
          </SidebarProvider>
        </div>
      </KitchenSinkSection>
    </div>
  );
}
