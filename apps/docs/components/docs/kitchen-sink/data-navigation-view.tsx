"use client";

import * as React from "react";
import { Check, Mail, Plus, Settings, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { KitchenSinkSection } from "../kitchen-sink-section";
import { meta } from "./meta";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { DataState } from "@/components/ui/data-state";
import { Empty, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import { PageActions, PageContainer, PageDescription, PageHeader, PageToolbar } from "@/components/ui/page";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuCollapsible, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
      <KitchenSinkSection {...meta("data-navigation", 0)} description="Ruta de navegación con el último tramo marcado como página actual.">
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

      <KitchenSinkSection {...meta("data-navigation", 1)} description="Card de contenido y card interactiva, que cambia de borde al pasar el ratón o el foco.">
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

      <KitchenSinkSection {...meta("data-navigation", 2)} description="Estado vacío con CTA para crear y su variante compacta para paneles estrechos.">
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

      <KitchenSinkSection {...meta("data-navigation", 3)} description="Error con reintento obligatorio (R22), en versión grande y compacta con código de diagnóstico.">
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

      <KitchenSinkSection {...meta("data-navigation", 4)} description="Orden canónico: pending &gt; error &gt; empty &gt; success (R19).">
        <div className="grid gap-4 sm:grid-cols-2">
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

      <KitchenSinkSection {...meta("data-navigation", 5)} description="Tabla con selección, badges de estado y acciones masivas.">
        <div className="flex flex-wrap items-end justify-between gap-3">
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

      <KitchenSinkSection {...meta("data-navigation", 6)} description="Pestañas segmentadas con su panel de contenido.">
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

      <KitchenSinkSection {...meta("data-navigation", 7)} description="Anatomía de página: cabecera con acciones y toolbar de búsqueda.">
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

      <KitchenSinkSection {...meta("data-navigation", 8)} description="Sidebar colapsable con grupos, sección activa y conmutación a rail de iconos.">
        {/* `contain: layout` makes this box the containing block for the sidebar's
            fixed panel; without it the panel escapes the card, covers the docs rail
            and takes the viewport height. overflow-hidden alone cannot clip fixed. */}
        <div
          className="h-64 w-full max-w-md overflow-hidden rounded-xl border border-border"
          style={{ contain: "layout" }}
        >
          <SidebarProvider>
            {/* `SidebarProvider` no crea ninguna fila: sin este `flex`, el
                `SidebarInset` se apila DEBAJO del panel fijo y cae fuera de
                la caja recortada (queda invisible). Es el mismo patrón que
                el bloque `shell`: `SidebarProvider > flex > Sidebar + Inset`. */}
            <div className="flex h-full overflow-hidden">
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
                      <SidebarMenuCollapsible
                        label="Ajustes"
                        icon={<Settings className="size-4" />}
                        tooltip="Ajustes"
                        isActive
                        defaultOpen
                      >
                        <SidebarMenuSub>
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton href="#generales" isActive aria-current="page">
                              Generales
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton href="#equipo">Equipo</SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        </SidebarMenuSub>
                      </SidebarMenuCollapsible>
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
                  <div className="grid gap-3 p-4">
                    <div className="rounded-lg border border-border p-3">
                      <p className="text-xs text-muted-foreground">Ingresos del periodo</p>
                      <p className="font-mono text-xl font-semibold">€48.230</p>
                    </div>
                    <div className="grid gap-2">
                      <div className="h-8 rounded-md bg-muted" />
                      <div className="h-8 rounded-md bg-muted" />
                      <div className="h-8 rounded-md bg-muted" />
                    </div>
                  </div>
                </div>
              </SidebarInset>
            </div>
          </SidebarProvider>
        </div>
      </KitchenSinkSection>

      <KitchenSinkSection {...meta("data-navigation", 9)} description="Contenedor con scroll propio: la barra usa tokens y el viewport entra en el orden de tabulación, así que una lista larga se recorre con teclado aunque no tenga enlaces.">
        <div className="grid gap-4">
          <ScrollArea className="h-56 rounded-lg border border-border">
            <ul className="grid gap-1 p-3 text-sm">
              {Array.from({ length: 24 }).map((_, index) => (
                <li key={index} className="rounded-md px-2 py-1 hover:bg-accent">
                  Factura #{String(2024 - index).padStart(4, "0")}
                </li>
              ))}
            </ul>
          </ScrollArea>
          {/* Horizontal a ancho completo: en media columna los chips se
              cortaban contra el borde y no se leía que la fila tenía más. */}
          <ScrollArea orientation="horizontal" className="rounded-lg border border-border">
            <div className="flex w-max gap-2 p-3">
              {[
                "tokens",
                "componentes",
                "blocks",
                "patrones",
                "accesibilidad",
                "motion",
                "z-index",
                "contratos",
                "superficies",
                "estados",
                "tema",
                "instalación",
              ].map((tag) => (
                <Badge key={tag} variant="outline" className="whitespace-nowrap">
                  {tag}
                </Badge>
              ))}
            </div>
          </ScrollArea>
        </div>
      </KitchenSinkSection>
    </div>
  );
}
