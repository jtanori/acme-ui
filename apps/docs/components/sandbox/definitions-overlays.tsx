"use client";

import * as React from "react";
import type { SandboxDefinition, SandboxProps, SandboxUpdate } from "./types";

const LazyDialogPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/dialog-preview").then((module) => ({ default: module.DialogPreview }))
);
const LazyAlertDialogPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/alert-dialog-preview").then((module) => ({ default: module.AlertDialogPreview }))
);
const LazySheetPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/sheet-preview").then((module) => ({ default: module.SheetPreview }))
);
const LazyPopoverPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/popover-preview").then((module) => ({ default: module.PopoverPreview }))
);
const LazyTooltipPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/tooltip-preview").then((module) => ({ default: module.TooltipPreview }))
);
const LazyDropdownMenuPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/dropdown-menu-preview").then((module) => ({ default: module.DropdownMenuPreview }))
);
const LazySidebarPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/sidebar-preview").then((module) => ({ default: module.SidebarPreview }))
);

const asString = (props: SandboxProps, key: string, fallback: string): string => typeof props[key] === "string" ? (props[key] as string) : fallback;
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
    render: (props, update) => (<LazyDialogPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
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
    render: (props, update) => (<LazyAlertDialogPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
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
    render: (props, update) => (<LazySheetPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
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
    render: (props, update) => (<LazyPopoverPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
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
    render: (props, update) => (<LazyTooltipPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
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
    render: (props, update) => (<LazyDropdownMenuPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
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
    render: (props, update) => (<LazySidebarPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
    generateCode: (props) => {
        const brand = asString(props, "brand", "Acme");
        const open = asBoolean(props, "open");
        return `// Estado controlado por el consumidor\nconst [open, setOpen] = React.useState(${open});\n\n<SidebarProvider open={open} onOpenChange={setOpen}>\n  {/* Abridor del drawer: en móvil el panel arranca cerrado. */}\n  <SidebarTrigger className="md:hidden" />\n  <Sidebar>\n    <SidebarHeader className="flex-row items-center gap-2">\n      <span className="text-sm font-semibold">${brand}</span>\n      <SidebarTrigger className="ml-auto" />\n    </SidebarHeader>\n    <SidebarContent>\n      <SidebarGroup>\n        <SidebarGroupLabel>General</SidebarGroupLabel>\n        <SidebarMenu>\n          <SidebarMenuItem>\n            <SidebarMenuButton isActive tooltip="Panel">\n              <Search /> <span className="group-data-[state=collapsed]:hidden">Panel</span>\n            </SidebarMenuButton>\n          </SidebarMenuItem>\n          <SidebarMenuCollapsible label="Proyectos" icon={<Users />} tooltip="Proyectos" isActive defaultOpen>\n            <SidebarMenuSub>\n              <SidebarMenuSubItem>\n                <SidebarMenuSubButton href="#resumen" isActive aria-current="page">Resumen</SidebarMenuSubButton>\n              </SidebarMenuSubItem>\n              <SidebarMenuSubItem>\n                <SidebarMenuSubButton href="#tareas">Tareas</SidebarMenuSubButton>\n              </SidebarMenuSubItem>\n            </SidebarMenuSub>\n          </SidebarMenuCollapsible>\n        </SidebarMenu>\n      </SidebarGroup>\n    </SidebarContent>\n  </Sidebar>\n</SidebarProvider>`;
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
