"use client";

import * as React from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eye,
  EyeOff,
  Mail,
  MoreHorizontal,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  Trash2,
  User,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormField } from "@/components/ui/form-field";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import dynamic from "next/dynamic";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ErrorState } from "@/components/ui/error-state";
import { DataState } from "@/components/ui/data-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  PageActions,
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
  SidebarMenuCollapsible,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

function SpinnerDemo() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card p-6">
        <Spinner className="size-12" />
        <p className="text-xs text-muted-foreground">Full-page · 48px</p>
      </div>
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-6">
        <p className="text-sm font-medium">Button loading</p>
        <div className="flex flex-wrap gap-2">
          <Button loading>Guardando cambios</Button>
          <Button variant="outline" loading>
            Enviando
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          El spinner sustituye al icono y bloquea clicks.
        </p>
      </div>
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-6">
        <p className="text-sm font-medium">Inline loading</p>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner className="size-4" />
          <span>Sincronizando datos…</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Acompaña texto sin bloquear la interfaz.
        </p>
      </div>
      <div className="relative flex min-h-32 items-center justify-center overflow-hidden rounded-xl border border-border bg-card p-6">
        <div className="grid gap-2 text-center">
          <p className="text-sm font-medium">Overlay loading</p>
          <p className="text-xs text-muted-foreground">Cargando detalle…</p>
        </div>
        <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-sm">
          <Spinner className="size-6" />
        </div>
      </div>
      <div className="rounded-xl border border-border bg-card p-6 sm:col-span-2">
        <p className="text-sm font-medium">Table shimmer</p>
        <div className="mt-3 grid gap-2">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="grid grid-cols-4 items-center gap-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-16 justify-self-end" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ButtonDemo() {
  const [loading, setLoading] = React.useState(false);
  const variants = ["default", "destructive", "outline", "secondary", "ghost", "link"] as const;
  const sizes = ["sm", "default", "lg"] as const;

  return (
    <div className="grid w-full gap-4">
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <div className="grid min-w-xl grid-cols-[7rem_repeat(3,minmax(0,1fr))] items-center gap-2 border-b border-border bg-muted/40 px-3 py-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          <span>Variante</span>
          <span>sm</span>
          <span>default</span>
          <span>lg</span>
        </div>
        {variants.map((variant) => (
          <div
            key={variant}
            className="grid min-w-xl grid-cols-[7rem_repeat(3,minmax(0,1fr))] items-center gap-2 border-b border-border px-3 py-2 last:border-0"
          >
            <span className="font-mono text-xs text-muted-foreground">{variant}</span>
            {sizes.map((size) => (
              <Button key={size} variant={variant} size={size} className="w-full">
                Button
              </Button>
            ))}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          loading={loading}
          onClick={() => {
            setLoading(true);
            setTimeout(() => setLoading(false), 1500);
          }}
        >
          Probar loading
        </Button>
        <Button variant="outline" size="icon" aria-label="Abrir ajustes">
          <Settings aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

function BadgeDemo() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <div className="rounded-xl border border-border bg-card p-4">
        <p className="mb-3 text-sm font-medium">Variantes semánticas</p>
        <div className="flex flex-wrap gap-2">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="destructive">Destructive</Badge>
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="info">Info</Badge>
        </div>
      </div>
      <div className="rounded-xl border border-border bg-card p-4">
        <p className="mb-3 text-sm font-medium">En contexto</p>
        <div className="grid gap-2 text-sm">
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2">
            <span>Factura INV-0042</span>
            <Badge variant="success">Pagada</Badge>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2">
            <span>Factura INV-0041</span>
            <Badge variant="warning">Pendiente</Badge>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2">
            <span>Notificaciones</span>
            <Badge variant="info">3 nuevas</Badge>
          </div>
        </div>
      </div>
    </div>
  );
}

function KbdDemo() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <div className="rounded-xl border border-border bg-card p-4">
        <p className="mb-3 text-sm font-medium">Atajos de búsqueda y navegación</p>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <KbdGroup>
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
          <span>Abrir búsqueda</span>
          <KbdGroup>
            <Kbd>Ctrl</Kbd>
            <Kbd>B</Kbd>
          </KbdGroup>
          <span>Alternar sidebar</span>
        </div>
      </div>
      <div className="rounded-xl border border-border bg-card p-4">
        <p className="mb-3 text-sm font-medium">Dentro de un input</p>
        <div className="flex items-center justify-between gap-2 rounded-lg border border-input px-3 py-2 text-sm text-muted-foreground">
          <span>Buscar componentes…</span>
          <KbdGroup>
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
        </div>
      </div>
    </div>
  );
}

function SeparatorDemo() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="text-sm">Contenido superior</div>
        <Separator className="my-3" />
        <div className="text-sm">Contenido inferior</div>
      </div>
      <div className="flex h-28 items-center gap-3 rounded-xl border border-border bg-card p-4 text-sm">
        <span>Sección A</span>
        <Separator orientation="vertical" />
        <span>Sección B</span>
      </div>
    </div>
  );
}

function SkeletonDemo() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
        <Skeleton className="size-10 rounded-full" />
        <div className="grid flex-1 gap-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
      <div className="grid gap-2 rounded-xl border border-border bg-card p-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );
}

function AvatarDemo() {
  return (
    <div className="flex w-full flex-wrap items-center gap-6">
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarImage src="https://github.com/shadcn.png" alt="Usuario" />
          <AvatarFallback>AC</AvatarFallback>
        </Avatar>
        <Avatar className="size-10">
          <AvatarFallback>JD</AvatarFallback>
        </Avatar>
        <Avatar className="size-12">
          <AvatarFallback>GH</AvatarFallback>
        </Avatar>
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm">
        <span className="text-muted-foreground">Equipo</span>
        <div className="flex -space-x-2">
          <Avatar className="size-7">
            <AvatarFallback>AL</AvatarFallback>
          </Avatar>
          <Avatar className="size-7">
            <AvatarFallback>AT</AvatarFallback>
          </Avatar>
          <Avatar className="size-7">
            <AvatarFallback>+3</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </div>
  );
}

function InputDemo() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <Input placeholder="tu@email.com" type="email" />
      <Input placeholder="Con error" aria-invalid="true" defaultValue="invalido@" />
      <Input placeholder="Deshabilitado" disabled />
    </div>
  );
}

function InputGroupDemo() {
  const [showPassword, setShowPassword] = React.useState(false);

  return (
    <div className="grid w-full max-w-sm gap-4">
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

      <FormField label="Contraseña" hint="Mínimo 8 caracteres.">
        <InputGroup>
          <InputGroupInput
            type={showPassword ? "text" : "password"}
            defaultValue="acme-ui"
            autoComplete="current-password"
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
      </FormField>

      <InputGroup>
        <InputGroupAddon>
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput disabled placeholder="Búsqueda deshabilitada" aria-label="Búsqueda deshabilitada" />
      </InputGroup>
    </div>
  );
}

function TextareaDemo() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <Textarea placeholder="Escribe tu mensaje…" rows={3} />
      <Textarea aria-invalid="true" defaultValue="Mensaje demasiado largo" rows={2} />
      <Textarea disabled placeholder="Deshabilitado" rows={2} />
    </div>
  );
}

function LabelDemo() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="grid gap-2">
        <Label htmlFor="demo-email">Correo electrónico</Label>
        <Input id="demo-email" type="email" placeholder="tu@email.com" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="demo-company">
          Empresa <span className="text-destructive">*</span>
        </Label>
        <Input id="demo-company" placeholder="Acme Corp" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="demo-disabled">Campo deshabilitado</Label>
        <Input id="demo-disabled" disabled placeholder="No editable" />
      </div>
    </div>
  );
}

function CheckboxDemo() {
  return (
    <div className="flex items-center gap-6">
      <label className="flex items-center gap-2 text-sm">
        <Checkbox defaultChecked /> Acepto términos
      </label>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox checked="indeterminate" /> Parcial
      </label>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox disabled /> Deshabilitado
      </label>
    </div>
  );
}

function SwitchDemo() {
  return (
    <div className="flex items-center gap-4">
      <label className="flex items-center gap-2 text-sm">
        <Switch defaultChecked /> Notificaciones
      </label>
      <label className="flex items-center gap-2 text-sm">
        <Switch /> Modo oscuro
      </label>
    </div>
  );
}

function SelectDemo() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="grid gap-2">
        <Label>Rol del miembro</Label>
        <Select>
          <SelectTrigger aria-label="Rol del miembro">
            <SelectValue placeholder="Selecciona un rol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="admin">Administrador</SelectItem>
            <SelectItem value="member">Miembro</SelectItem>
            <SelectItem value="viewer">Solo lectura</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label>Plan (deshabilitado)</Label>
        <Select disabled>
          <SelectTrigger aria-label="Plan deshabilitado">
            <SelectValue placeholder="Plan Enterprise" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="enterprise">Enterprise</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

function FormFieldDemo() {
  const [email, setEmail] = React.useState("");
  const invalid = email.length > 0 && !email.includes("@");
  return (
    <div className="grid w-full max-w-sm gap-4">
      <FormField
        label="Email"
        required
        error={invalid ? "Introduce un email válido" : undefined}
        hint="Usaremos este email para notificaciones."
      >
        <Input
          type="email"
          placeholder="tu@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </FormField>
    </div>
  );
}

function CardDemo() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Ingresos</CardTitle>
          <CardDescription>Últimos 30 días</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold tabular-nums">$12,430</p>
        </CardContent>
        <CardFooter>
          <Button variant="outline" size="sm">Ver detalle</Button>
        </CardFooter>
      </Card>
      <Card variant="interactive" tabIndex={0}>
        <CardHeader>
          <CardTitle>Proyecto activo</CardTitle>
          <CardDescription>Card interactive con hover/focus</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            12 tareas completadas · 3 miembros
          </p>
        </CardContent>
        <CardFooter>
          <Button size="sm" variant="secondary">Abrir proyecto</Button>
        </CardFooter>
      </Card>
    </div>
  );
}

function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Filtrar resultados</Button>
      </PopoverTrigger>
      <PopoverContent className="grid w-64 gap-3">
        <div>
          <p className="text-sm font-medium">Filtros rápidos</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Superficie Nivel 2 con animación scale por data-state.
          </p>
        </div>
        <div className="grid gap-2">
          <label className="flex items-center gap-2 text-sm">
            <Checkbox defaultChecked /> Solo activos
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox /> Solo mis proyectos
          </label>
        </div>
        <Button size="sm">Aplicar filtros</Button>
      </PopoverContent>
    </Popover>
  );
}

function TooltipDemo() {
  return (
    <TooltipProvider delayDuration={150}>
      <div className="grid w-full max-w-sm grid-cols-2 gap-3">
        {(["top", "right", "bottom", "left"] as const).map((side) => (
          <Tooltip key={side}>
            <TooltipTrigger asChild>
              <Button variant="outline" className="capitalize">{side}</Button>
            </TooltipTrigger>
            <TooltipContent side={side}>
              Tooltip hacia {side} · z-tooltip (80)
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}

function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Abrir dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar perfil</DialogTitle>
          <DialogDescription>
            Actualiza tu información personal. Los cambios se guardan al confirmar.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label htmlFor="dialog-name">Nombre</Label>
          <Input id="dialog-name" defaultValue="Ada Lovelace" />
        </div>
        <DialogFooter>
          <Button variant="outline">Cancelar</Button>
          <Button>Guardar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AlertDialogDemo() {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive">Eliminar proyecto</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar proyecto?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción es irreversible. Se eliminarán todos los datos asociados.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction variant="destructive">Eliminar definitivamente</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function SheetDemo() {
  const sides = ["top", "right", "bottom", "left"] as const;
  return (
    <div className="flex flex-wrap gap-2">
      {sides.map((side) => (
        <Sheet key={side}>
          <SheetTrigger asChild>
            <Button variant="outline" className="capitalize">{side}</Button>
          </SheetTrigger>
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle>Sheet {side}</SheetTitle>
              <SheetDescription>Panel lateral con animación desde el borde.</SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  );
}

function DropdownMenuDemo() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          <MoreHorizontal className="size-4" /> Acciones
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Mi cuenta</DropdownMenuLabel>
        <DropdownMenuItem><User className="size-4" /> Perfil</DropdownMenuItem>
        <DropdownMenuItem><Settings className="size-4" /> Ajustes</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive"><Trash2 className="size-4" /> Eliminar</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function TabsDemo() {
  return (
    <Tabs defaultValue="general" className="w-full max-w-sm">
      <TabsList>
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="miembros">Miembros</TabsTrigger>
        <TabsTrigger value="facturacion">Facturación</TabsTrigger>
      </TabsList>
      <TabsContent value="general" className="text-sm text-muted-foreground">
        Configuración general del espacio de trabajo.
      </TabsContent>
      <TabsContent value="miembros" className="text-sm text-muted-foreground">
        Gestiona los miembros de tu equipo.
      </TabsContent>
      <TabsContent value="facturacion" className="text-sm text-muted-foreground">
        Planes, facturas y métodos de pago.
      </TabsContent>
    </Tabs>
  );
}

function EmptyDemo() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <Empty>
        <EmptyMedia variant="icon"><Mail className="size-5" /></EmptyMedia>
        <EmptyTitle>No hay mensajes</EmptyTitle>
        <EmptyDescription>
          Cuando recibas mensajes aparecerán aquí. Crea una carpeta para empezar.
        </EmptyDescription>
        <EmptyContent>
          <Button size="sm">Nuevo mensaje</Button>
        </EmptyContent>
      </Empty>
      <Empty variant="compact">
        <EmptyMedia variant="icon"><Mail className="size-5" /></EmptyMedia>
        <div>
          <EmptyTitle>Bandeja vacía</EmptyTitle>
          <EmptyDescription>Variante compact para paneles estrechos.</EmptyDescription>
        </div>
      </Empty>
    </div>
  );
}

function ErrorStateDemo() {
  const [retries, setRetries] = React.useState(0);
  return (
    <div className="grid w-full gap-4">
      <ErrorState
        title="No se pudieron cargar los datos"
        description="Comprueba tu conexión e inténtalo de nuevo."
        onRetry={() => setRetries((current) => current + 1)}
      />
      <ErrorState
        variant="compact"
        title="Sin conexión"
        code="ERR_TIMEOUT · req_8f2c"
        onRetry={() => setRetries((current) => current + 1)}
      />
      <p className="text-xs text-muted-foreground" data-error-retry>
        Reintentos: {retries}
      </p>
    </div>
  );
}

function DataStateDemo() {
  const [status, setStatus] = React.useState<"pending" | "error" | "success">("success");
  const [empty, setEmpty] = React.useState(false);
  const data = empty ? [] : ["Elemento 1", "Elemento 2", "Elemento 3"];
  return (
    <div className="grid w-full gap-3">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={status === "pending" ? "default" : "outline"} onClick={() => setStatus("pending")}>pending</Button>
        <Button size="sm" variant={status === "error" ? "default" : "outline"} onClick={() => setStatus("error")}>error</Button>
        <Button size="sm" variant={empty ? "default" : "outline"} onClick={() => { setEmpty(!empty); setStatus("success"); }}>empty</Button>
        <Button size="sm" variant={status === "success" && !empty ? "default" : "outline"} onClick={() => { setEmpty(false); setStatus("success"); }}>success</Button>
      </div>
      <div className="rounded-xl border border-border p-4">
        <DataState
          status={status}
          data={data}
          onRetry={() => setStatus("success")}
          loading={
            <div className="grid gap-2">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-5 w-1/3" />
            </div>
          }
        >
          {(items) => (
            <ul className="grid gap-2 text-sm">
              {items.map((item) => (
                <li key={item} className="rounded-md border border-border px-3 py-2">{item}</li>
              ))}
            </ul>
          )}
        </DataState>
      </div>
    </div>
  );
}

function SonnerDemo() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => toast("Evento creado")}>Toast</Button>
      <Button variant="outline" onClick={() => toast.success("Cambios guardados")}>Success</Button>
      <Button variant="outline" onClick={() => toast.error("No se pudo eliminar")}>Error</Button>
      <Button variant="outline" onClick={() => toast.warning("Quedan 2 créditos")}>Warning</Button>
      <Button variant="outline" onClick={() => toast.info("Nueva versión disponible")}>Info</Button>
    </div>
  );
}

function TableDemo() {
  return (
    <Table className="max-w-lg">
      <TableHeader>
        <TableRow>
          <TableHead>Usuario</TableHead>
          <TableHead>Estado</TableHead>
          <TableHead className="text-right">Acciones</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[
          { name: "Ada Lovelace", active: true },
          { name: "Alan Turing", active: true },
          { name: "Grace Hopper", active: false },
        ].map((user) => (
          <TableRow key={user.name}>
            <TableCell className="font-medium">{user.name}</TableCell>
            <TableCell>
              <Badge variant={user.active ? "success" : "secondary"}>
                {user.active ? "Activo" : "Inactivo"}
              </Badge>
            </TableCell>
            <TableCell className="text-right">
              <Button variant="ghost" size="sm">Ver</Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function BreadcrumbDemo() {
  return (
    <div className="grid w-full gap-4">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#">Inicio</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#">Proyectos</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Acme Corp</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#">Inicio</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#">Configuración</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#">Facturación</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Métodos de pago</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
}

function PageDemo() {
  return (
    <div className="w-full rounded-xl border border-border">
      <PageContainer>
        <PageHeader>
          <div>
            <PageTitle>Proyectos</PageTitle>
            <PageDescription>Gestiona los proyectos de tu equipo.</PageDescription>
          </div>
          <PageActions>
            <Button variant="outline" size="sm">Exportar</Button>
            <Button size="sm"><Sparkles className="size-4" /> Nuevo proyecto</Button>
          </PageActions>
        </PageHeader>
      </PageContainer>
    </div>
  );
}

function SidebarDemo() {
  return (
    // `contain: layout` hace que este recuadro sea el bloque contenedor del panel
    // fijo: sin él, en móvil el drawer escapa del demo y tapa la página.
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
                    <Search className="size-4" />
                    <span>Panel</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <Bell className="size-4" />
                    <span>Notificaciones</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuCollapsible
                  label="Proyectos"
                  icon={<Users aria-hidden="true" className="size-4" />}
                  tooltip="Proyectos"
                  isActive
                  defaultOpen
                >
                  <SidebarMenuSub>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#resumen" isActive aria-current="page">
                        Resumen
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#tareas">Tareas</SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#archivo">Archivo</SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  </SidebarMenuSub>
                </SidebarMenuCollapsible>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <div className="flex h-full flex-col p-4">
            <SidebarTrigger />
            <p className="mt-4 text-sm text-muted-foreground">Contenido principal</p>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}

function AccordionDemo() {
  return (
    <Accordion type="single" collapsible defaultValue="envio" className="w-full max-w-md">
      <AccordionItem value="envio">
        <AccordionTrigger>¿Cuándo llega mi pedido?</AccordionTrigger>
        <AccordionContent>
          Los pedidos nacionales salen en 24 h y llegan en 2 a 4 días hábiles. Recibes el número de
          guía por correo en cuanto se factura.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="devolucion">
        <AccordionTrigger>¿Puedo devolver un artículo?</AccordionTrigger>
        <AccordionContent>
          Tienes 30 días desde la entrega. La devolución es gratuita si el paquete conserva su
          embalaje original.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="factura">
        <AccordionTrigger>¿Cómo descargo mi factura?</AccordionTrigger>
        <AccordionContent>
          Entra en Facturación → Facturas y descarga el PDF del mes. También la enviamos al correo
          de la cuenta.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

function CollapsibleDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="w-full max-w-md rounded-lg border border-border bg-card p-4">
      <Collapsible open={open} onOpenChange={setOpen}>
        <div className="flex items-center justify-between gap-4">
          <div className="grid gap-1">
            <span className="text-sm font-medium">Equipo de diseño</span>
            <span className="text-xs text-muted-foreground">6 miembros · 2 invitaciones pendientes</span>
          </div>
          <CollapsibleTrigger asChild>
            <Button variant="outline" size="sm">
              {open ? "Ocultar" : "Ver miembros"}
              <ChevronDown
                aria-hidden="true"
                className={open ? "size-4 rotate-180 transition-transform" : "size-4 transition-transform"}
              />
            </Button>
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent>
          <ul className="mt-3 grid gap-1 border-t border-border pt-3 text-sm text-muted-foreground">
            <li>Ana Ruiz · Lead</li>
            <li>Bruno Silva · Producto</li>
            <li>Carla Méndez · Investigación</li>
          </ul>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

function RadioGroupDemo() {
  return (
    <RadioGroup defaultValue="mensual" className="w-full max-w-sm">
      {[
        { value: "mensual", label: "Mensual", hint: "Facturación cada mes, cancela cuando quieras." },
        { value: "anual", label: "Anual", hint: "Dos meses gratis frente al plan mensual." },
        { value: "empresa", label: "Empresa", hint: "Contrato anual con factura y soporte dedicado." },
      ].map((plan) => (
        <div key={plan.value} className="flex items-start gap-3 rounded-md border border-border p-3">
          <RadioGroupItem id={`plan-${plan.value}`} value={plan.value} className="mt-1" />
          <div className="grid gap-1">
            <Label htmlFor={`plan-${plan.value}`}>{plan.label}</Label>
            <span className="text-xs text-muted-foreground">{plan.hint}</span>
          </div>
        </div>
      ))}
    </RadioGroup>
  );
}

function PaginationDemo() {
  return (
    <Pagination className="w-full">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#pagina-anterior" />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#pagina-1">1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#pagina-2" isActive>
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#pagina-3">3</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#pagina-12">12</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#pagina-siguiente" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

// Demos whose dependencies are heavy (Radix menu, cmdk, React Hook Form + zod) live
// in their own module: the chunk is requested only by the page that renders it, and
// `ssr` stays on so the docs page still ships the markup the a11y sweep audits.
const FormDemo = dynamic(() => import("./form-demo").then((mod) => mod.FormDemo));
const NavigationMenuDemo = dynamic(() =>
  import("./navigation-menu-demo").then((mod) => mod.NavigationMenuDemo)
);
const CommandDemo = dynamic(() => import("./command-demo").then((mod) => mod.CommandDemo));
const ToggleDemo = dynamic(() => import("./toggle-demo").then((mod) => mod.ToggleDemo));
const ToggleGroupDemo = dynamic(() => import("./toggle-group-demo").then((mod) => mod.ToggleGroupDemo));
const SliderDemo = dynamic(() => import("./slider-demo").then((mod) => mod.SliderDemo));
const ProgressDemo = dynamic(() => import("./progress-demo").then((mod) => mod.ProgressDemo));
const AlertDemo = dynamic(() => import("./alert-demo").then((mod) => mod.AlertDemo));
const ScrollAreaDemo = dynamic(() => import("./scroll-area-demo").then((mod) => mod.ScrollAreaDemo));
const SettingsLayoutDemo = dynamic(() =>
  import("./settings-layout-demo").then((mod) => mod.SettingsLayoutDemo)
);
const CalendarDemo = dynamic(() => import("./calendar-demo").then((mod) => mod.CalendarDemo));
const ComboboxDemo = dynamic(() => import("./combobox-demo").then((mod) => mod.ComboboxDemo));

const DEMOS: Record<string, React.ComponentType> = {
  spinner: SpinnerDemo,
  button: ButtonDemo,
  badge: BadgeDemo,
  kbd: KbdDemo,
  separator: SeparatorDemo,
  skeleton: SkeletonDemo,
  avatar: AvatarDemo,
  input: InputDemo,
  "input-group": InputGroupDemo,
  textarea: TextareaDemo,
  label: LabelDemo,
  checkbox: CheckboxDemo,
  switch: SwitchDemo,
  select: SelectDemo,
  "form-field": FormFieldDemo,
  card: CardDemo,
  popover: PopoverDemo,
  tooltip: TooltipDemo,
  dialog: DialogDemo,
  "alert-dialog": AlertDialogDemo,
  sheet: SheetDemo,
  "dropdown-menu": DropdownMenuDemo,
  tabs: TabsDemo,
  empty: EmptyDemo,
  "error-state": ErrorStateDemo,
  "data-state": DataStateDemo,
  sonner: SonnerDemo,
  table: TableDemo,
  breadcrumb: BreadcrumbDemo,
  page: PageDemo,
  sidebar: SidebarDemo,
  accordion: AccordionDemo,
  collapsible: CollapsibleDemo,
  "radio-group": RadioGroupDemo,
  pagination: PaginationDemo,
  "navigation-menu": NavigationMenuDemo,
  command: CommandDemo,
  form: FormDemo,
  toggle: ToggleDemo,
  "toggle-group": ToggleGroupDemo,
  slider: SliderDemo,
  progress: ProgressDemo,
  alert: AlertDemo,
  "scroll-area": ScrollAreaDemo,
  "settings-layout": SettingsLayoutDemo,
  calendar: CalendarDemo,
  combobox: ComboboxDemo,
};

export function ComponentDemo({ name }: { name: string }) {
  const Demo = DEMOS[name] ?? SpinnerDemo;
  return <Demo />;
}

export function hasDemo(name: string): boolean {
  return name in DEMOS;
}
