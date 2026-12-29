"use client";

import * as React from "react";
import type { SandboxDefinition, SandboxProps } from "./types";
import { asBoolean, asString } from "./previews/shared";

const lazyNamed = <T extends React.ComponentType<SandboxProps>>(
  loader: () => Promise<Record<string, T>>,
  exportName: string
) =>
  React.lazy(async () => {
    const module = await loader();
    return { default: module[exportName] as T };
  });

const AccordionPreview = lazyNamed(() => import("./previews/accordion-preview"), "AccordionPreview");
const CollapsiblePreview = lazyNamed(() => import("./previews/collapsible-preview"), "CollapsiblePreview");
const RadioGroupPreview = lazyNamed(() => import("./previews/radio-group-preview"), "RadioGroupPreview");
const PaginationPreview = lazyNamed(() => import("./previews/pagination-preview"), "PaginationPreview");
const NavigationMenuPreview = lazyNamed(
  () => import("./previews/navigation-menu-preview"),
  "NavigationMenuPreview"
);
const ComboboxPreview = lazyNamed(() => import("./previews/combobox-preview"), "ComboboxPreview");
const CommandPreview = lazyNamed(() => import("./previews/command-preview"), "CommandPreview");
const FormPreview = lazyNamed(() => import("./previews/form-preview"), "FormPreview");
const TogglePreview = lazyNamed(() => import("./previews/toggle-preview"), "TogglePreview");
const ToggleGroupPreview = lazyNamed(
  () => import("./previews/toggle-group-preview"),
  "ToggleGroupPreview"
);
const SliderPreview = lazyNamed(() => import("./previews/slider-preview"), "SliderPreview");
const ProgressPreview = lazyNamed(() => import("./previews/progress-preview"), "ProgressPreview");
const AlertPreview = lazyNamed(() => import("./previews/alert-preview"), "AlertPreview");
const ScrollAreaPreview = lazyNamed(() => import("./previews/scroll-area-preview"), "ScrollAreaPreview");
const SettingsLayoutPreview = lazyNamed(
  () => import("./previews/settings-layout-preview"),
  "SettingsLayoutPreview"
);
const CalendarPreview = lazyNamed(() => import("./previews/calendar-preview"), "CalendarPreview");

const quote = (value: string): string => JSON.stringify(value);
const prop = (name: string, value: string): string => ` ${name}=${quote(value)}`;
const boolProp = (name: string, enabled: boolean): string => (enabled ? ` ${name}` : "");

const accordionDefinition: SandboxDefinition = {
  name: "accordion",
  controls: [
    {
      type: "select",
      key: "type",
      label: "Tipo",
      options: [
        { value: "single", label: "single" },
        { value: "multiple", label: "multiple" },
      ],
    },
    { type: "boolean", key: "collapsible", label: "Colapsable" },
  ],
  defaultProps: { type: "single", collapsible: true },
  render: (props) => <AccordionPreview key={JSON.stringify(props)} {...props} />,
  generateCode: (props) => {
    const type = asString(props, "type", "single");
    const collapsible = type === "single" && asBoolean(props, "collapsible");
    const defaultValue = type === "multiple" ? "{[\"item-1\"]}" : '"item-1"';
    return `<Accordion type="${type}"${collapsible ? " collapsible" : ""} defaultValue=${defaultValue}>\n  <AccordionItem value="item-1">\n    <AccordionTrigger>¿Incluye tokens semánticos?</AccordionTrigger>\n    <AccordionContent>…</AccordionContent>\n  </AccordionItem>\n</Accordion>`;
  },
};

const collapsibleDefinition: SandboxDefinition = {
  name: "collapsible",
  controls: [
    { type: "text", key: "label", label: "Etiqueta", placeholder: "Mostrar detalles" },
    { type: "boolean", key: "defaultOpen", label: "Abierto al cargar" },
  ],
  defaultProps: { label: "Mostrar detalles", defaultOpen: false },
  render: (props) => <CollapsiblePreview key={JSON.stringify(props)} {...props} />,
  generateCode: (props) =>
    `<Collapsible${boolProp("defaultOpen", asBoolean(props, "defaultOpen"))}>\n  <CollapsibleTrigger asChild>\n    <button type="button">${asString(props, "label", "Mostrar detalles")}</button>\n  </CollapsibleTrigger>\n  <CollapsibleContent>…</CollapsibleContent>\n</Collapsible>`,
};

const radioGroupDefinition: SandboxDefinition = {
  name: "radio-group",
  controls: [
    {
      type: "select",
      key: "value",
      label: "Seleccionado",
      options: [
        { value: "starter", label: "Starter" },
        { value: "pro", label: "Pro" },
        { value: "enterprise", label: "Enterprise" },
      ],
    },
    {
      type: "select",
      key: "orientation",
      label: "Orientación",
      options: [
        { value: "vertical", label: "vertical" },
        { value: "horizontal", label: "horizontal" },
      ],
    },
    { type: "boolean", key: "disabled", label: "Deshabilitado" },
  ],
  defaultProps: { value: "pro", orientation: "vertical", disabled: false },
  render: (props) => <RadioGroupPreview key={JSON.stringify(props)} {...props} />,
  generateCode: (props) =>
    `<RadioGroup defaultValue=${quote(asString(props, "value", "pro"))} orientation=${quote(asString(props, "orientation", "vertical"))}${boolProp("disabled", asBoolean(props, "disabled"))}>\n  <RadioGroupItem value="starter" id="starter" />\n  <Label htmlFor="starter">Starter</Label>\n</RadioGroup>`,
};

const paginationDefinition: SandboxDefinition = {
  name: "pagination",
  controls: [
    {
      type: "select",
      key: "activePage",
      label: "Página activa",
      options: [
        { value: "1", label: "1" },
        { value: "2", label: "2" },
        { value: "3", label: "3" },
        { value: "4", label: "4" },
      ],
    },
    { type: "boolean", key: "showEllipsis", label: "Con elipsis" },
  ],
  defaultProps: { activePage: "2", showEllipsis: false },
  render: (props) => <PaginationPreview key={JSON.stringify(props)} {...props} />,
  generateCode: (props) =>
    `<Pagination>\n  <PaginationContent>\n    <PaginationItem><PaginationPrevious href="#pagina-anterior" /></PaginationItem>\n    <PaginationItem><PaginationLink href="#pagina-${asString(props, "activePage", "2")}" isActive>${asString(props, "activePage", "2")}</PaginationLink></PaginationItem>\n    ${asBoolean(props, "showEllipsis") ? "<PaginationItem><PaginationEllipsis /></PaginationItem>\n    " : ""}<PaginationItem><PaginationNext href="#pagina-siguiente" /></PaginationItem>\n  </PaginationContent>\n</Pagination>`,
};

const navigationMenuDefinition: SandboxDefinition = {
  name: "navigation-menu",
  controls: [
    {
      type: "select",
      key: "orientation",
      label: "Orientación",
      options: [
        { value: "horizontal", label: "horizontal" },
        { value: "vertical", label: "vertical" },
      ],
    },
    {
      type: "select",
      key: "delayDuration",
      label: "Retardo (ms)",
      options: [
        { value: "0", label: "0" },
        { value: "200", label: "200" },
        { value: "500", label: "500" },
      ],
    },
  ],
  defaultProps: { orientation: "horizontal", delayDuration: "200" },
  render: (props) => <NavigationMenuPreview key={JSON.stringify(props)} {...props} />,
  generateCode: (props) =>
    `<NavigationMenu orientation=${quote(asString(props, "orientation", "horizontal"))} delayDuration={${Number(asString(props, "delayDuration", "200"))}}>\n  <NavigationMenuList>\n    <NavigationMenuItem>\n      <NavigationMenuTrigger>Producto</NavigationMenuTrigger>\n      <NavigationMenuContent>…</NavigationMenuContent>\n    </NavigationMenuItem>\n  </NavigationMenuList>\n</NavigationMenu>`,
};

const comboboxDefinition: SandboxDefinition = {
  name: "combobox",
  controls: [
    { type: "text", key: "placeholder", label: "Placeholder", placeholder: "Elegir país…" },
    { type: "boolean", key: "loading", label: "Cargando" },
    { type: "boolean", key: "error", label: "Error" },
    { type: "boolean", key: "disabled", label: "Deshabilitado" },
  ],
  defaultProps: { placeholder: "Elegir país…", loading: false, error: false, disabled: false },
  render: (props) => <ComboboxPreview {...props} />,
  generateCode: (props) => {
    const error = asBoolean(props, "error") ? ' error="No se pudieron cargar los países."' : "";
    return `<Combobox\n  options={countries}\n  defaultValue="mx"\n  placeholder=${quote(asString(props, "placeholder", "Elegir país…"))}${boolProp("loading", asBoolean(props, "loading"))}${error}${boolProp("disabled", asBoolean(props, "disabled"))}\n  onValueChange={setCountry}\n/>`;
  },
};

const commandDefinition: SandboxDefinition = {
  name: "command",
  controls: [
    { type: "text", key: "placeholder", label: "Placeholder", placeholder: "Buscar comando…" },
    { type: "text", key: "label", label: "Etiqueta", placeholder: "Sugerencias" },
    { type: "boolean", key: "shouldFilter", label: "Filtrar" },
  ],
  defaultProps: { placeholder: "Buscar comando…", label: "Sugerencias", shouldFilter: true },
  render: (props) => <CommandPreview key={JSON.stringify(props)} {...props} />,
  generateCode: (props) =>
    `<Command label=${quote(asString(props, "label", "Sugerencias"))} shouldFilter={${asBoolean(props, "shouldFilter")}}>\n  <CommandInput placeholder=${quote(asString(props, "placeholder", "Buscar comando…"))} />\n  <CommandList>\n    <CommandEmpty>Sin resultados.</CommandEmpty>\n    <CommandItem value="ir a componentes" onSelect={() => {}}>Ir a componentes</CommandItem>\n  </CommandList>\n</Command>`,
};

const formDefinition: SandboxDefinition = {
  name: "form",
  controls: [
    { type: "text", key: "label", label: "Etiqueta", placeholder: "Nombre" },
    { type: "text", key: "hint", label: "Ayuda", placeholder: "Como quieres que te llamemos." },
    { type: "boolean", key: "required", label: "Obligatorio" },
  ],
  defaultProps: { label: "Nombre", hint: "Como quieres que te llamemos.", required: true },
  render: (props) => <FormPreview key={JSON.stringify(props)} {...props} />,
  generateCode: (props) =>
    `<Form {...form}>\n  <form onSubmit={form.handleSubmit(onSubmit)}>\n    <Field control={form.control} name="name"${asBoolean(props, "required") ? ' rules={{ required: "Obligatorio" }}' : ""} render={({ field }) => (\n      <FormItem>\n        <FormLabel>${asString(props, "label", "Nombre")}</FormLabel>\n        <FormControl><Input {...field} /></FormControl>\n        <FormDescription>${asString(props, "hint", "")}</FormDescription>\n        <FormMessage />\n      </FormItem>\n    )} />\n  </form>\n</Form>`,
};

const toggleDefinition: SandboxDefinition = {
  name: "toggle",
  controls: [
    {
      type: "select",
      key: "variant",
      label: "Variante",
      options: [
        { value: "default", label: "default" },
        { value: "outline", label: "outline" },
        { value: "segmented", label: "segmented" },
      ],
    },
    {
      type: "select",
      key: "size",
      label: "Tamaño",
      options: [
        { value: "sm", label: "sm" },
        { value: "default", label: "default" },
        { value: "lg", label: "lg" },
      ],
    },
    { type: "boolean", key: "pressed", label: "Presionado" },
    { type: "boolean", key: "disabled", label: "Deshabilitado" },
  ],
  defaultProps: { variant: "default", size: "default", pressed: false, disabled: false },
  render: (props) => <TogglePreview key={JSON.stringify(props)} {...props} />,
  generateCode: (props) =>
    `<Toggle aria-label="Negrita" variant=${quote(asString(props, "variant", "default"))} size=${quote(asString(props, "size", "default"))}${boolProp("defaultPressed", asBoolean(props, "pressed"))}${boolProp("disabled", asBoolean(props, "disabled"))}>\n  <Bold aria-hidden="true" />\n</Toggle>`,
};

const toggleGroupDefinition: SandboxDefinition = {
  name: "toggle-group",
  controls: [
    {
      type: "select",
      key: "type",
      label: "Tipo",
      options: [
        { value: "single", label: "single" },
        { value: "multiple", label: "multiple" },
      ],
    },
    {
      type: "select",
      key: "variant",
      label: "Variante",
      options: [
        { value: "segmented", label: "segmented" },
        { value: "outline", label: "outline" },
      ],
    },
    {
      type: "select",
      key: "size",
      label: "Tamaño",
      options: [
        { value: "sm", label: "sm" },
        { value: "default", label: "default" },
        { value: "lg", label: "lg" },
      ],
    },
    {
      type: "select",
      key: "orientation",
      label: "Orientación",
      options: [
        { value: "horizontal", label: "horizontal" },
        { value: "vertical", label: "vertical" },
      ],
    },
    { type: "boolean", key: "disabled", label: "Deshabilitado" },
  ],
  defaultProps: { type: "single", variant: "segmented", size: "default", orientation: "horizontal", disabled: false },
  render: (props) => <ToggleGroupPreview key={JSON.stringify(props)} {...props} />,
  generateCode: (props) => {
    const type = asString(props, "type", "single");
    const defaultValue = type === "multiple" ? '{["left"]}' : '"left"';
    return `<ToggleGroup type="${type}" defaultValue=${defaultValue} variant=${quote(asString(props, "variant", "segmented"))} size=${quote(asString(props, "size", "default"))} orientation=${quote(asString(props, "orientation", "horizontal"))}${boolProp("disabled", asBoolean(props, "disabled"))}>\n  <ToggleGroupItem value="left" aria-label="Izquierda"><AlignLeft /></ToggleGroupItem>\n  <ToggleGroupItem value="center" aria-label="Centro"><AlignCenter /></ToggleGroupItem>\n</ToggleGroup>`;
  },
};

const sliderDefinition: SandboxDefinition = {
  name: "slider",
  controls: [
    {
      type: "select",
      key: "value",
      label: "Valor inicial",
      options: [
        { value: "20", label: "20" },
        { value: "50", label: "50" },
        { value: "60", label: "60" },
        { value: "80", label: "80" },
      ],
    },
    {
      type: "select",
      key: "orientation",
      label: "Orientación",
      options: [
        { value: "horizontal", label: "horizontal" },
        { value: "vertical", label: "vertical" },
      ],
    },
    { type: "boolean", key: "disabled", label: "Deshabilitado" },
  ],
  defaultProps: { value: "60", orientation: "horizontal", disabled: false },
  render: (props) => <SliderPreview key={JSON.stringify(props)} {...props} />,
  generateCode: (props) =>
    `<Slider defaultValue={[${Number(asString(props, "value", "60"))}]} orientation=${quote(asString(props, "orientation", "horizontal"))}${boolProp("disabled", asBoolean(props, "disabled"))} aria-label="Volumen" />`,
};

const progressDefinition: SandboxDefinition = {
  name: "progress",
  controls: [
    {
      type: "select",
      key: "value",
      label: "Valor",
      options: [
        { value: "indeterminate", label: "indeterminado" },
        { value: "0", label: "0" },
        { value: "40", label: "40" },
        { value: "75", label: "75" },
        { value: "100", label: "100" },
      ],
    },
    {
      type: "select",
      key: "indicator",
      label: "Indicador",
      options: [
        { value: "primary", label: "primary" },
        { value: "success", label: "success" },
        { value: "destructive", label: "destructive" },
      ],
    },
  ],
  defaultProps: { value: "60", indicator: "primary" },
  render: (props) => <ProgressPreview key={JSON.stringify(props)} {...props} />,
  generateCode: (props) => {
    const raw = asString(props, "value", "60");
    const indicator = asString(props, "indicator", "primary");
    const valueAttr = raw === "indeterminate" ? "" : ` value={${Number(raw)}}`;
    const className = indicator === "primary" ? "" : ` indicatorClassName="bg-${indicator}"`;
    return `<Progress${valueAttr}${className} aria-label="Progreso" />`;
  },
};

const alertDefinition: SandboxDefinition = {
  name: "alert",
  controls: [
    {
      type: "select",
      key: "variant",
      label: "Variante",
      options: [
        { value: "default", label: "default" },
        { value: "info", label: "info" },
        { value: "success", label: "success" },
        { value: "warning", label: "warning" },
        { value: "destructive", label: "destructive" },
      ],
    },
    { type: "text", key: "title", label: "Título", placeholder: "Cambios sin guardar" },
    {
      type: "text",
      key: "description",
      label: "Descripción",
      placeholder: "Salir de la página descarta la edición del borrador.",
    },
  ],
  defaultProps: {
    variant: "default",
    title: "Cambios sin guardar",
    description: "Salir de la página descarta la edición del borrador.",
  },
  render: (props) => <AlertPreview key={JSON.stringify(props)} {...props} />,
  generateCode: (props) =>
    `<Alert variant=${quote(asString(props, "variant", "default"))}>\n  <AlertTitle>${asString(props, "title", "Cambios sin guardar")}</AlertTitle>\n  <AlertDescription>${asString(props, "description", "Salir de la página descarta la edición del borrador.")}</AlertDescription>\n</Alert>`,
};

const scrollAreaDefinition: SandboxDefinition = {
  name: "scroll-area",
  controls: [
    {
      type: "select",
      key: "orientation",
      label: "Orientación",
      options: [
        { value: "vertical", label: "vertical" },
        { value: "horizontal", label: "horizontal" },
        { value: "both", label: "both" },
      ],
    },
  ],
  defaultProps: { orientation: "vertical" },
  render: (props) => <ScrollAreaPreview key={JSON.stringify(props)} {...props} />,
  generateCode: (props) => {
    const orientation = asString(props, "orientation", "vertical");
    return `<ScrollArea${orientation === "vertical" ? "" : ` orientation="${orientation}"`} className="h-44 w-full max-w-xs rounded-lg border">\n  …\n</ScrollArea>`;
  },
};

const settingsLayoutDefinition: SandboxDefinition = {
  name: "settings-layout",
  controls: [
    { type: "text", key: "title", label: "Título", placeholder: "Configuración" },
    { type: "boolean", key: "dirty", label: "Dirty" },
    { type: "boolean", key: "saving", label: "Guardando" },
    { type: "boolean", key: "dangerTint", label: "Danger tint" },
  ],
  defaultProps: { title: "Configuración", dirty: false, saving: false, dangerTint: true },
  render: (props) => <SettingsLayoutPreview key={JSON.stringify(props)} {...props} />,
  generateCode: (props) =>
    `<SettingsLayout\n  title=${quote(asString(props, "title", "Configuración"))}\n  sections={sections}\n  dirty={${asBoolean(props, "dirty")}}\n  saving={${asBoolean(props, "saving")}}\n  dangerTint={${asBoolean(props, "dangerTint")}}\n  onSave={save}\n  onDiscard={discard}\n/>`,
};

const calendarDefinition: SandboxDefinition = {
  name: "calendar",
  controls: [
    {
      type: "select",
      key: "mode",
      label: "Modo",
      options: [
        { value: "single", label: "single" },
        { value: "range", label: "range" },
      ],
    },
    { type: "boolean", key: "showOutsideDays", label: "Días fuera de mes" },
    { type: "boolean", key: "weekends", label: "Deshabilitar fines de semana" },
  ],
  defaultProps: { mode: "single", showOutsideDays: true, weekends: false },
  render: (props) => <CalendarPreview key={JSON.stringify(props)} {...props} />,
  generateCode: (props) => {
    const mode = asString(props, "mode", "single");
    return `<Calendar\n  mode="${mode}"\n  selected={${mode === "range" ? "range" : "date"}}\n  onSelect={${mode === "range" ? "setRange" : "setDate"}}\n  defaultMonth={new Date(2026, 11, 27)}\n  showOutsideDays={${asBoolean(props, "showOutsideDays")}}\n  disabled={${asBoolean(props, "weekends") ? "{ day: isWeekend }" : "undefined"}}\n/>`;
  },
};

export const EXTRA_SANDBOX_DEFINITIONS: Record<string, SandboxDefinition> = {
  accordion: accordionDefinition,
  alert: alertDefinition,
  calendar: calendarDefinition,
  collapsible: collapsibleDefinition,
  combobox: comboboxDefinition,
  command: commandDefinition,
  form: formDefinition,
  "navigation-menu": navigationMenuDefinition,
  pagination: paginationDefinition,
  progress: progressDefinition,
  "radio-group": radioGroupDefinition,
  "scroll-area": scrollAreaDefinition,
  "settings-layout": settingsLayoutDefinition,
  slider: sliderDefinition,
  toggle: toggleDefinition,
  "toggle-group": toggleGroupDefinition,
};
