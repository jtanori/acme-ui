"use client";

import * as React from "react";
import { MoreHorizontal, Settings, SlidersHorizontal, Trash2, User } from "lucide-react";
import { toast } from "sonner";
import { KitchenSinkSection } from "../kitchen-sink-section";
import { meta } from "./meta";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function OverlaysKitchenSink() {
  const [onlyActive, setOnlyActive] = React.useState(true);
  const [onlyMine, setOnlyMine] = React.useState(false);
  const [uploadProgress, setUploadProgress] = React.useState(45);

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

      <KitchenSinkSection {...meta("overlays", 7)}>
        <p className="text-sm text-muted-foreground">
          Avisos inline con rol e icono por severidad y barras de progreso determinado e
          indeterminado. El color nunca es la única señal: cada aviso lleva título, texto e icono.
        </p>
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          <div className="grid gap-3">
            <Alert>
              <AlertTitle>Cambios sin guardar</AlertTitle>
              <AlertDescription>Salir de la página descarta la edición del borrador.</AlertDescription>
            </Alert>
            <Alert variant="info">
              <AlertTitle>Nueva versión del registro</AlertTitle>
              <AlertDescription>El CLI detecta 3 componentes actualizados.</AlertDescription>
            </Alert>
            <Alert variant="success">
              <AlertTitle>Factura emitida</AlertTitle>
              <AlertDescription>La factura #0042 ya está disponible para descargar.</AlertDescription>
            </Alert>
            <Alert variant="warning">
              <AlertTitle>Cuota cerca del límite</AlertTitle>
              <AlertDescription>Has usado el 92 % del almacenamiento del plan.</AlertDescription>
            </Alert>
            <Alert variant="destructive">
              <AlertTitle>No se pudo guardar</AlertTitle>
              <AlertDescription>Revisa la conexión y vuelve a intentarlo.</AlertDescription>
            </Alert>
          </div>
          <div className="grid content-start gap-5">
            <div className="grid gap-2">
              <div className="flex items-center justify-between text-sm">
                <span>Subida de archivos</span>
                <span className="tabular-nums text-muted-foreground">{uploadProgress}%</span>
              </div>
              <Progress
                value={uploadProgress}
                aria-label={`Subida de archivos: ${uploadProgress}%`}
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setUploadProgress((current) => Math.min(100, current + 20))}
                >
                  Avanzar 20%
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setUploadProgress(0)}>
                  Reiniciar
                </Button>
              </div>
            </div>
            <div className="grid gap-2">
              <span className="text-sm">Completado con otra semántica</span>
              <Progress value={100} aria-label="Sincronización completada" indicatorClassName="bg-success" />
            </div>
            <div className="grid gap-2">
              <span className="text-sm">Indeterminado (sin porcentaje)</span>
              <Progress aria-label="Sincronizando cambios" />
            </div>
          </div>
        </div>
      </KitchenSinkSection>
    </div>
  );
}
