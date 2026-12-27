"use client";

import * as React from "react";
import { Bell, MoreHorizontal, Search, Settings, Trash2, User } from "lucide-react";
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
import { Button } from "@/components/ui/button";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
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
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { SandboxDefinition, SandboxProps } from "./types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;

const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

const SIDES = [
  { value: "top", label: "top" },
  { value: "right", label: "right" },
  { value: "bottom", label: "bottom" },
  { value: "left", label: "left" },
] as const;

type Side = (typeof SIDES)[number]["value"];

const asSide = (props: SandboxProps, key: string, fallback: Side): Side => {
  const value = asString(props, key, fallback);
  return (SIDES.find((side) => side.value === value)?.value ?? fallback) as Side;
};

/**
 * Overlay definitions are controlled: the "Abierto" control drives `open`, so
 * the preview and the generated code agree — and the code shows the controlled
 * form, which is what a consumer wiring overlays to a router or a form writes.
 *
 * Two different write-back rules, on purpose:
 *
 * - **Modal** overlays (dialog, alert-dialog, sheet, dropdown-menu — Radix
 *   dropdowns are modal and set `pointer-events: none` on the body) keep Radix's full
 *   `onOpenChange`, because Esc and the overlay press must close them, and the
 *   modal layer blocks the controls anyway while they are open.
 * - **Non-modal** ones (popover, tooltip) only accept `true` from
 *   Radix. Their dismiss-on-outside-press fires *before* the click that lands on
 *   another sandbox control, so a full write-back double-toggles: Radix sets
 *   `false`, the control's click sets `true` again, and the overlay never closes.
 *   Instead they close through their own affordances (menu items, "Aplicar
 *   filtros") or through the control itself.
 */
const dialogDefinition: SandboxDefinition = {
  name: "dialog",
  controls: [
    { type: "text", key: "title", label: "Título", placeholder: "Editar perfil" },
    { type: "boolean", key: "open", label: "Abierto" },
    { type: "boolean", key: "footer", label: "Con pie" },
  ],
  defaultProps: { title: "Editar perfil", open: false, footer: true },
  render: (props, update) => {
    const open = asBoolean(props, "open");
    return (
      <Dialog open={open} onOpenChange={(next) => update("open", next)}>
        <DialogTrigger asChild>
          <Button>Abrir dialog</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{asString(props, "title", "Editar perfil")}</DialogTitle>
            <DialogDescription>
              Actualiza tu información personal. Los cambios se guardan al confirmar.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="sandbox-dialog-name">Nombre</Label>
            <Input id="sandbox-dialog-name" defaultValue="Ada Lovelace" />
          </div>
          {asBoolean(props, "footer") ? (
            <DialogFooter>
              <Button variant="outline" onClick={() => update("open", false)}>
                Cancelar
              </Button>
              <Button onClick={() => update("open", false)}>Guardar</Button>
            </DialogFooter>
          ) : null}
        </DialogContent>
      </Dialog>
    );
  },
  generateCode: (props) => {
    const title = asString(props, "title", "Editar perfil");
    const footer = asBoolean(props, "footer")
      ? '\n    <DialogFooter>\n      <Button variant="outline">Cancelar</Button>\n      <Button>Guardar</Button>\n    </DialogFooter>'
      : "";
    return `<Dialog open={open} onOpenChange={setOpen}>\n  <DialogTrigger asChild>\n    <Button>Abrir dialog</Button>\n  </DialogTrigger>\n  <DialogContent>\n    <DialogHeader>\n      <DialogTitle>${title}</DialogTitle>\n      <DialogDescription>Actualiza tu información personal.</DialogDescription>\n    </DialogHeader>\n    <Input defaultValue="Ada Lovelace" />${footer}\n  </DialogContent>\n</Dialog>`;
  },
};

const alertDialogDefinition: SandboxDefinition = {
  name: "alert-dialog",
  controls: [
    { type: "text", key: "title", label: "Título", placeholder: "Eliminar proyecto" },
    { type: "boolean", key: "open", label: "Abierto" },
  ],
  defaultProps: { title: "Eliminar proyecto", open: false },
  render: (props, update) => (
    <AlertDialog open={asBoolean(props, "open")} onOpenChange={(next) => update("open", next)}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive">Eliminar proyecto</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{asString(props, "title", "Eliminar proyecto")}</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción es permanente y no se puede deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={() => update("open", false)}>Eliminar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
  generateCode: (props) => {
    const title = asString(props, "title", "Eliminar proyecto");
    return `<AlertDialog open={open} onOpenChange={setOpen}>\n  <AlertDialogTrigger asChild>\n    <Button variant="destructive">Eliminar proyecto</Button>\n  </AlertDialogTrigger>\n  <AlertDialogContent>\n    <AlertDialogHeader>\n      <AlertDialogTitle>${title}</AlertDialogTitle>\n      <AlertDialogDescription>Esta acción es permanente y no se puede deshacer.</AlertDialogDescription>\n    </AlertDialogHeader>\n    <AlertDialogFooter>\n      <AlertDialogCancel>Cancelar</AlertDialogCancel>\n      <AlertDialogAction>Eliminar</AlertDialogAction>\n    </AlertDialogFooter>\n  </AlertDialogContent>\n</AlertDialog>`;
  },
};

const sheetDefinition: SandboxDefinition = {
  name: "sheet",
  controls: [
    { type: "select", key: "side", label: "Borde", options: SIDES },
    { type: "text", key: "title", label: "Título", placeholder: "Filtros" },
    { type: "boolean", key: "open", label: "Abierto" },
  ],
  defaultProps: { side: "right", title: "Filtros", open: false },
  render: (props, update) => {
    const side = asSide(props, "side", "right");
    return (
      <Sheet open={asBoolean(props, "open")} onOpenChange={(next) => update("open", next)}>
        <SheetTrigger asChild>
          <Button variant="outline">Abrir sheet</Button>
        </SheetTrigger>
        <SheetContent side={side}>
          <SheetHeader>
            <SheetTitle>{asString(props, "title", "Filtros")}</SheetTitle>
            <SheetDescription>Panel desde el borde {side}.</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    );
  },
  generateCode: (props) => {
    const side = asSide(props, "side", "right");
    const title = asString(props, "title", "Filtros");
    return `<Sheet open={open} onOpenChange={setOpen}>\n  <SheetTrigger asChild>\n    <Button variant="outline">Abrir sheet</Button>\n  </SheetTrigger>\n  <SheetContent side="${side}">\n    <SheetHeader>\n      <SheetTitle>${title}</SheetTitle>\n      <SheetDescription>Panel desde el borde ${side}.</SheetDescription>\n    </SheetHeader>\n  </SheetContent>\n</Sheet>`;
  },
};

const popoverDefinition: SandboxDefinition = {
  name: "popover",
  controls: [
    { type: "text", key: "trigger", label: "Etiqueta del trigger", placeholder: "Filtrar resultados" },
    { type: "boolean", key: "open", label: "Abierto" },
    { type: "boolean", key: "filters", label: "Con checkboxes" },
  ],
  defaultProps: { trigger: "Filtrar resultados", open: false, filters: true },
  render: (props, update) => (
    <Popover open={asBoolean(props, "open")} onOpenChange={(next) => next && update("open", true)}>
      <PopoverTrigger asChild>
        <Button variant="outline">{asString(props, "trigger", "Filtrar resultados")}</Button>
      </PopoverTrigger>
      <PopoverContent className="grid w-64 gap-3">
        <div>
          <p className="text-sm font-medium">Filtros rápidos</p>
          <p className="mt-1 text-xs text-muted-foreground">Superficie Nivel 2 anclada al trigger.</p>
        </div>
        {asBoolean(props, "filters") ? (
          <div className="grid gap-2">
            <label className="flex items-center gap-2 text-sm">
              <Checkbox defaultChecked /> Solo activos
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox /> Solo mis proyectos
            </label>
          </div>
        ) : null}
        <Button size="sm" onClick={() => update("open", false)}>
          Aplicar filtros
        </Button>
      </PopoverContent>
    </Popover>
  ),
  generateCode: (props) => {
    const trigger = asString(props, "trigger", "Filtrar resultados");
    const filters = asBoolean(props, "filters")
      ? '\n    <div className="grid gap-2">\n      <label><Checkbox defaultChecked /> Solo activos</label>\n      <label><Checkbox /> Solo mis proyectos</label>\n    </div>'
      : "";
    return `<Popover open={open} onOpenChange={setOpen}>\n  <PopoverTrigger asChild>\n    <Button variant="outline">${trigger}</Button>\n  </PopoverTrigger>\n  <PopoverContent className="grid w-64 gap-3">\n    <p className="text-sm font-medium">Filtros rápidos</p>${filters}\n    <Button size="sm">Aplicar filtros</Button>\n  </PopoverContent>\n</Popover>`;
  },
};

const tooltipDefinition: SandboxDefinition = {
  name: "tooltip",
  controls: [
    { type: "select", key: "side", label: "Lado", options: SIDES },
    { type: "text", key: "content", label: "Contenido", placeholder: "Guardar cambios" },
    { type: "boolean", key: "open", label: "Forzar abierto" },
  ],
  defaultProps: { side: "top", content: "Guardar cambios", open: false },
  render: (props, update) => {
    const side = asSide(props, "side", "top");
    return (
      <TooltipProvider delayDuration={150}>
        <Tooltip open={asBoolean(props, "open")} onOpenChange={(next) => next && update("open", true)}>
          <TooltipTrigger asChild>
            <Button variant="outline">Pasar el cursor</Button>
          </TooltipTrigger>
          <TooltipContent side={side}>{asString(props, "content", "Guardar cambios")}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  },
  generateCode: (props) => {
    const side = asSide(props, "side", "top");
    const content = asString(props, "content", "Guardar cambios");
    return `<TooltipProvider delayDuration={150}>\n  <Tooltip>\n    <TooltipTrigger asChild>\n      <Button variant="outline">Pasar el cursor</Button>\n    </TooltipTrigger>\n    <TooltipContent side="${side}">${content}</TooltipContent>\n  </Tooltip>\n</TooltipProvider>`;
  },
};

const dropdownMenuDefinition: SandboxDefinition = {
  name: "dropdown-menu",
  controls: [
    { type: "text", key: "trigger", label: "Etiqueta del trigger", placeholder: "Acciones" },
    { type: "boolean", key: "open", label: "Abierto" },
    { type: "boolean", key: "destructive", label: "Acción destructiva" },
  ],
  defaultProps: { trigger: "Acciones", open: false, destructive: true },
  render: (props, update) => (
    <DropdownMenu open={asBoolean(props, "open")} onOpenChange={(next) => update("open", next)}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          <MoreHorizontal aria-hidden="true" className="size-4" />
          {asString(props, "trigger", "Acciones")}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Mi cuenta</DropdownMenuLabel>
        <DropdownMenuItem onSelect={() => update("open", false)}>
          <User aria-hidden="true" className="size-4" /> Perfil
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => update("open", false)}>
          <Settings aria-hidden="true" className="size-4" /> Ajustes
        </DropdownMenuItem>
        {asBoolean(props, "destructive") ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">
              <Trash2 aria-hidden="true" className="size-4" /> Eliminar
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  generateCode: (props) => {
    const trigger = asString(props, "trigger", "Acciones");
    const destructive = asBoolean(props, "destructive")
      ? '\n    <DropdownMenuSeparator />\n    <DropdownMenuItem variant="destructive"><Trash2 /> Eliminar</DropdownMenuItem>'
      : "";
    return `<DropdownMenu open={open} onOpenChange={setOpen}>\n  <DropdownMenuTrigger asChild>\n    <Button variant="outline"><MoreHorizontal /> ${trigger}</Button>\n  </DropdownMenuTrigger>\n  <DropdownMenuContent>\n    <DropdownMenuLabel>Mi cuenta</DropdownMenuLabel>\n    <DropdownMenuItem><User /> Perfil</DropdownMenuItem>\n    <DropdownMenuItem><Settings /> Ajustes</DropdownMenuItem>${destructive}\n  </DropdownMenuContent>\n</DropdownMenu>`;
  },
};

const sidebarDefinition: SandboxDefinition = {
  name: "sidebar",
  controls: [
    { type: "text", key: "brand", label: "Marca", placeholder: "Acme" },
    { type: "boolean", key: "open", label: "Abierto" },
  ],
  defaultProps: { brand: "Acme", open: true },
  render: (props) => {
    const open = asBoolean(props, "open");
    // Two layout facts drive this composition, both verified in the browser:
    // 1. `Sidebar` is `position: fixed` on desktop, so the box needs
    //    `contain: layout` to act as its containing block — otherwise it escapes
    //    and covers the docs chrome.
    // 2. `SidebarProvider` renders context only (no wrapper element), so a
    //    `SidebarInset` sibling stacks *below* the rail and never shows inside a
    //    preview box. The preview therefore demonstrates the rail itself, with
    //    the documented toggle placed in `SidebarHeader`. `SidebarInset` belongs
    //    to full-page layouts.
    // 3. Collapsed mode shrinks the rail but never hides label text, so the label
    //    spans carry `group-data-[state=collapsed]:hidden` — the pattern consumers
    //    need, and it is mirrored in the generated code.
    return (
      <div
        className="relative h-64 w-72 max-w-full overflow-hidden rounded-xl border border-border"
        style={{ contain: "layout" }}
      >
        {/* SidebarProvider owns its open state today (registry issue #121), so the
            control remounts it rather than pretending it is controlled. */}
        <SidebarProvider key={open ? "open" : "closed"} defaultOpen={open}>
          {/* En móvil el drawer arranca cerrado y su trigger vive dentro del panel,
              así que el preview necesita un abridor fuera: sin él el demo quedaría
              muerto por debajo de 768px (#143). */}
          <SidebarTrigger className="absolute top-2 right-2 z-(--z-sticky) md:hidden" />
          <Sidebar>
            <SidebarHeader className="flex-row items-center gap-2">
              <div className="size-5 shrink-0 rounded-md bg-primary" />
              <span className="text-sm font-semibold group-data-[state=collapsed]:hidden">
                {asString(props, "brand", "Acme")}
              </span>
              <SidebarTrigger className="ml-auto" />
            </SidebarHeader>
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>General</SidebarGroupLabel>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive tooltip="Panel">
                      <Search aria-hidden="true" className="size-4" />
                      <span className="group-data-[state=collapsed]:hidden">Panel</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Notificaciones">
                      <Bell aria-hidden="true" className="size-4" />
                      <span className="group-data-[state=collapsed]:hidden">Notificaciones</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
        </SidebarProvider>
      </div>
    );
  },
  generateCode: (props) => {
    const brand = asString(props, "brand", "Acme");
    const open = asBoolean(props, "open");
    return `<SidebarProvider defaultOpen={${open}}>\n  {/* Abridor del drawer: en móvil el panel arranca cerrado. */}\n  <SidebarTrigger className="md:hidden" />\n  <Sidebar>\n    <SidebarHeader className="flex-row items-center gap-2">\n      <span className="text-sm font-semibold">${brand}</span>\n      <SidebarTrigger className="ml-auto" />\n    </SidebarHeader>\n    <SidebarContent>\n      <SidebarGroup>\n        <SidebarGroupLabel>General</SidebarGroupLabel>\n        <SidebarMenu>\n          <SidebarMenuItem>\n            <SidebarMenuButton isActive tooltip="Panel">\n              <Search /> <span className=\"group-data-[state=collapsed]:hidden\">Panel</span>\n            </SidebarMenuButton>\n          </SidebarMenuItem>\n        </SidebarMenu>\n      </SidebarGroup>\n    </SidebarContent>\n  </Sidebar>\n</SidebarProvider>`;
  },
};

export const OVERLAY_DEFINITIONS: Record<string, SandboxDefinition> = {
  dialog: dialogDefinition,
  "alert-dialog": alertDialogDefinition,
  sheet: sheetDefinition,
  popover: popoverDefinition,
  tooltip: tooltipDefinition,
  "dropdown-menu": dropdownMenuDefinition,
  sidebar: sidebarDefinition,
};
