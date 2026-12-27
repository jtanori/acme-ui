"use client";

import * as React from "react";
import type { SandboxDefinition, SandboxProps, SandboxUpdate } from "./types";

const LazyLabelPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/label-preview").then((module) => ({ default: module.LabelPreview }))
);
const LazyCardPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/card-preview").then((module) => ({ default: module.CardPreview }))
);
const LazyBreadcrumbPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/breadcrumb-preview").then((module) => ({ default: module.BreadcrumbPreview }))
);
const LazyTablePreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/table-preview").then((module) => ({ default: module.TablePreview }))
);
const LazyTabsPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/tabs-preview").then((module) => ({ default: module.TabsPreview }))
);
const LazyEmptyPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/empty-preview").then((module) => ({ default: module.EmptyPreview }))
);
const LazyErrorStatePreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/error-state-preview").then((module) => ({ default: module.ErrorStatePreview }))
);
const LazyFormFieldPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/form-field-preview").then((module) => ({ default: module.FormFieldPreview }))
);
const LazyInputGroupPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/input-group-preview").then((module) => ({ default: module.InputGroupPreview }))
);
const LazyDataStatePreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/data-state-preview").then((module) => ({ default: module.DataStatePreview }))
);
const LazyPagePreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/page-preview").then((module) => ({ default: module.PagePreview }))
);
const LazySonnerPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/sonner-preview").then((module) => ({ default: module.SonnerPreview }))
);

const asString = (props: SandboxProps, key: string, fallback: string): string => typeof props[key] === "string" ? (props[key] as string) : fallback;
const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;
const labelDefinition: SandboxDefinition = {
    name: "label",
    controls: [{ type: "text", key: "text", label: "Texto", placeholder: "Correo electrónico" }],
    defaultProps: { text: "Correo electrónico" },
    render: (props, update) => (<LazyLabelPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
    generateCode: (props) => `<Label htmlFor="email">${asString(props, "text", "Correo electrónico")}</Label>\n<Input id="email" placeholder="tu@correo.com" />`,
};
const cardDefinition: SandboxDefinition = {
    name: "card",
    controls: [
        {
            type: "select",
            key: "variant",
            label: "Variante",
            options: [
                { value: "default", label: "default" },
                { value: "interactive", label: "interactive" },
            ],
        },
        { type: "text", key: "title", label: "Título", placeholder: "Resumen del mes" },
        { type: "boolean", key: "description", label: "Con descripción" },
        { type: "boolean", key: "footer", label: "Con pie" },
    ],
    defaultProps: { variant: "default", title: "Resumen del mes", description: true, footer: true },
    render: (props, update) => (<LazyCardPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
    generateCode: (props) => {
        const variant = asString(props, "variant", "default");
        const title = asString(props, "title", "Resumen del mes");
        const attrs = variant === "default" ? "" : ` variant="${variant}"`;
        const lines = [
            `<Card${attrs}>`,
            "  <CardHeader>",
            `    <CardTitle>${title}</CardTitle>`,
            asBoolean(props, "description") ? "    <CardDescription>12 pedidos · 4 pendientes de envío.</CardDescription>" : null,
            "  </CardHeader>",
            "  <CardContent>El contenido va en CardContent.</CardContent>",
            asBoolean(props, "footer") ? "  <CardFooter><Button size=\"sm\">Ver detalle</Button></CardFooter>" : null,
            "</Card>",
        ];
        return lines.filter(Boolean).join("\n");
    },
};
const breadcrumbDefinition: SandboxDefinition = {
    name: "breadcrumb",
    controls: [
        { type: "text", key: "current", label: "Página actual", placeholder: "Usuarios" },
        { type: "boolean", key: "collapsed", label: "Ruta colapsada" },
    ],
    defaultProps: { current: "Usuarios", collapsed: false },
    render: (props, update) => (<LazyBreadcrumbPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
    generateCode: (props) => {
        const current = asString(props, "current", "Usuarios");
        const middle = asBoolean(props, "collapsed")
            ? "  <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>\n  <BreadcrumbSeparator />\n"
            : "  <BreadcrumbItem><BreadcrumbLink href=\"/panel\">Panel</BreadcrumbLink></BreadcrumbItem>\n  <BreadcrumbSeparator />\n";
        return `<Breadcrumb>\n  <BreadcrumbList>\n  <BreadcrumbItem><BreadcrumbLink href="/">Inicio</BreadcrumbLink></BreadcrumbItem>\n  <BreadcrumbSeparator />\n${middle}  <BreadcrumbItem><BreadcrumbPage>${current}</BreadcrumbPage></BreadcrumbItem>\n  </BreadcrumbList>\n</Breadcrumb>`;
    },
};
const tableDefinition: SandboxDefinition = {
    name: "table",
    controls: [
        {
            type: "select",
            key: "rows",
            label: "Filas",
            options: [
                { value: "2", label: "2" },
                { value: "4", label: "4" },
            ],
        },
        { type: "boolean", key: "caption", label: "Con caption" },
        { type: "boolean", key: "footer", label: "Con pie" },
    ],
    defaultProps: { rows: "2", caption: false, footer: false },
    render: (props, update) => (<LazyTablePreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
    generateCode: (props) => {
        const count = Number(asString(props, "rows", "2"));
        const rows = [
            { name: "Lucía Fernández", role: "Administrador" },
            { name: "Marco Ruiz", role: "Editor" },
            { name: "Carmen Ortiz", role: "Administrador" },
            { name: "Diego Salas", role: "Editor" },
        ].slice(0, count);
        const caption = asBoolean(props, "caption") ? "  <TableCaption>Miembros del equipo.</TableCaption>\n" : "";
        const body = rows
            .map((row) => `    <TableRow><TableCell>${row.name}</TableCell><TableCell>${row.role}</TableCell></TableRow>`)
            .join("\n");
        return `<Table>\n${caption}  <TableHeader>\n    <TableRow><TableHead>Usuario</TableHead><TableHead>Rol</TableHead></TableRow>\n  </TableHeader>\n  <TableBody>\n${body}\n  </TableBody>\n</Table>`;
    },
};
const tabsDefinition: SandboxDefinition = {
    name: "tabs",
    controls: [
        {
            type: "select",
            key: "variant",
            label: "Variante",
            options: [
                { value: "segmented", label: "segmented" },
                { value: "underline", label: "underline" },
            ],
        },
        {
            type: "select",
            key: "count",
            label: "Pestañas",
            options: [
                { value: "2", label: "2" },
                { value: "3", label: "3" },
            ],
        },
    ],
    defaultProps: { variant: "segmented", count: "3" },
    render: (props, update) => (<LazyTabsPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
    generateCode: (props) => {
        const variant = asString(props, "variant", "segmented");
        const count = Number(asString(props, "count", "3"));
        const listAttrs = variant === "segmented" ? "" : ` variant="${variant}"`;
        const triggers = [
            '    <TabsTrigger value="cuenta">Cuenta</TabsTrigger>',
            '    <TabsTrigger value="equipo">Equipo</TabsTrigger>',
            count === 3 ? '    <TabsTrigger value="facturacion">Facturación</TabsTrigger>' : null,
        ].filter(Boolean);
        const contents = [
            '  <TabsContent value="cuenta">Ajustes de la cuenta.</TabsContent>',
            '  <TabsContent value="equipo">Miembros del equipo.</TabsContent>',
            count === 3 ? '  <TabsContent value="facturacion">Facturas y método de pago.</TabsContent>' : null,
        ].filter(Boolean);
        return `<Tabs defaultValue="cuenta">\n  <TabsList${listAttrs}>\n${triggers.join("\n")}\n  </TabsList>\n${contents.join("\n")}\n</Tabs>`;
    },
};
const emptyDefinition: SandboxDefinition = {
    name: "empty",
    controls: [
        {
            type: "select",
            key: "variant",
            label: "Variante",
            options: [
                { value: "default", label: "default" },
                { value: "compact", label: "compact" },
            ],
        },
        { type: "text", key: "title", label: "Título", placeholder: "Sin resultados" },
        { type: "boolean", key: "action", label: "Con CTA" },
    ],
    defaultProps: { variant: "default", title: "Sin resultados", action: true },
    render: (props, update) => (<LazyEmptyPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
    generateCode: (props) => {
        const variant = asString(props, "variant", "default");
        const title = asString(props, "title", "Sin resultados");
        const attrs = variant === "default" ? "" : ` variant="${variant}"`;
        const content = asBoolean(props, "action")
            ? `\n  <EmptyContent${variant === "compact" ? ' className="ml-auto"' : ""}><Button size="sm">Crear elemento</Button></EmptyContent>`
            : "";
        return `<Empty${attrs}>\n  <EmptyMedia variant="icon"><Inbox /></EmptyMedia>\n  <EmptyTitle>${title}</EmptyTitle>\n  <EmptyDescription>Prueba con otros filtros o crea el primer elemento.</EmptyDescription>${content}\n</Empty>`;
    },
};
const errorStateDefinition: SandboxDefinition = {
    name: "error-state",
    controls: [
        { type: "text", key: "title", label: "Título", placeholder: "No se pudieron cargar los datos" },
        {
            type: "select",
            key: "variant",
            label: "Variante",
            options: [
                { value: "default", label: "default" },
                { value: "compact", label: "compact" },
            ],
        },
        { type: "boolean", key: "code", label: "Con código" },
        { type: "boolean", key: "retry", label: "Con reintentar" },
        { type: "boolean", key: "retrying", label: "Reintentando" },
    ],
    defaultProps: {
        title: "No se pudieron cargar los datos",
        variant: "default",
        code: true,
        retry: true,
        retrying: false,
    },
    render: (props, update) => (<LazyErrorStatePreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
    generateCode: (props) => {
        const variant = asString(props, "variant", "default");
        const title = asString(props, "title", "No se pudieron cargar los datos");
        const lines = [
            `<ErrorState`,
            `  title="${title}"`,
            '  description="La conexión se interrumpió. Vuelve a intentarlo."',
            asBoolean(props, "code") ? '  code="E_NETWORK_503"' : null,
            variant === "default" ? null : `  variant="${variant}"`,
            asBoolean(props, "retrying") ? "  retrying" : null,
            asBoolean(props, "retry") ? "  onRetry={refetch}" : null,
            "/>",
        ];
        return lines.filter(Boolean).join("\n");
    },
};
const formFieldDefinition: SandboxDefinition = {
    name: "form-field",
    controls: [
        { type: "text", key: "label", label: "Etiqueta", placeholder: "Correo electrónico" },
        { type: "text", key: "hint", label: "Ayuda", placeholder: "Solo correo corporativo." },
        { type: "text", key: "error", label: "Error", placeholder: "Introduce un correo válido." },
        { type: "boolean", key: "required", label: "Obligatorio" },
    ],
    defaultProps: { label: "Correo electrónico", hint: "", error: "", required: true },
    render: (props, update) => (<LazyFormFieldPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
    generateCode: (props) => {
        const label = asString(props, "label", "Correo electrónico");
        const hint = asString(props, "hint", "");
        const error = asString(props, "error", "");
        const attrs = [
            `label="${label}"`,
            hint ? `hint="${hint}"` : null,
            error ? `error="${error}"` : null,
            asBoolean(props, "required") ? "required" : null,
        ]
            .filter(Boolean)
            .join(" ");
        return `<FormField ${attrs}>\n  <Input placeholder="tu@correo.com"${error ? " aria-invalid" : ""} />\n</FormField>`;
    },
};
const inputGroupDefinition: SandboxDefinition = {
    name: "input-group",
    controls: [
        { type: "text", key: "placeholder", label: "Placeholder", placeholder: "Buscar componentes…" },
        { type: "boolean", key: "leading", label: "Icono inicial" },
        { type: "boolean", key: "kbd", label: "Atajo (Kbd)" },
        { type: "boolean", key: "password", label: "Campo de contraseña" },
    ],
    defaultProps: {
        placeholder: "Buscar componentes…",
        leading: true,
        kbd: true,
        password: true,
        revealed: false,
    },
    render: (props, update) => (<LazyInputGroupPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
    generateCode: (props) => {
        const placeholder = asString(props, "placeholder", "Buscar componentes…");
        const leading = asBoolean(props, "leading")
            ? '  <InputGroupAddon><Search /></InputGroupAddon>\n'
            : "";
        const trailing = asBoolean(props, "kbd")
            ? '  <InputGroupAddon align="end"><Kbd>⌘K</Kbd></InputGroupAddon>\n'
            : "";
        const search = `<InputGroup>\n${leading}  <InputGroupInput type="search" placeholder="${placeholder}" />\n${trailing}</InputGroup>`;
        if (!asBoolean(props, "password"))
            return search;
        const password = `<FormField label="Contraseña" hint="Mínimo 8 caracteres.">\n  <InputGroup>\n    <InputGroupInput type="password" autoComplete="current-password" />\n    <InputGroupAddon align="end">\n      <InputGroupButton aria-label="Mostrar contraseña"><Eye /></InputGroupButton>\n    </InputGroupAddon>\n  </InputGroup>\n</FormField>`;
        return `${search}\n\n${password}`;
    },
};
const dataStateDefinition: SandboxDefinition = {
    name: "data-state",
    controls: [
        {
            type: "select",
            key: "status",
            label: "Estado",
            options: [
                { value: "pending", label: "pending" },
                { value: "error", label: "error" },
                { value: "success", label: "success" },
            ],
        },
        { type: "boolean", key: "empty", label: "Sin datos" },
    ],
    defaultProps: { status: "success", empty: false },
    render: (props, update) => (<LazyDataStatePreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
    generateCode: (props) => {
        const status = asString(props, "status", "success");
        const empty = asBoolean(props, "empty");
        return `<DataState\n  status="${status}"\n  data={${empty ? "[]" : "rows"}}\n  isEmpty={(rows) => rows.length === 0}\n  onRetry={refetch}\n>\n  {(rows) => (\n    <ul>{rows.map((row) => <li key={row}>{row}</li>)}</ul>\n  )}\n</DataState>`;
    },
};
const pageDefinition: SandboxDefinition = {
    name: "page",
    controls: [
        { type: "text", key: "title", label: "Título", placeholder: "Proyectos" },
        { type: "text", key: "description", label: "Descripción", placeholder: "3 activos · 1 archivado." },
        { type: "boolean", key: "actions", label: "Con acciones" },
    ],
    defaultProps: { title: "Proyectos", description: "3 activos · 1 archivado.", actions: true },
    render: (props, update) => (<LazyPagePreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
    generateCode: (props) => {
        const title = asString(props, "title", "Proyectos");
        const description = asString(props, "description", "3 activos · 1 archivado.");
        const actions = asBoolean(props, "actions")
            ? '\n  <PageActions>\n    <Button variant="outline" size="sm">Exportar</Button>\n    <Button size="sm">Nuevo proyecto</Button>\n  </PageActions>'
            : "";
        return `<PageContainer>\n  <PageHeader>\n    <div>\n      <PageTitle>${title}</PageTitle>\n      <PageDescription>${description}</PageDescription>\n    </div>${actions}\n  </PageHeader>\n</PageContainer>`;
    },
};
const sonnerDefinition: SandboxDefinition = {
    name: "sonner",
    controls: [
        {
            type: "select",
            key: "type",
            label: "Tipo",
            options: [
                { value: "success", label: "success" },
                { value: "error", label: "error" },
                { value: "warning", label: "warning" },
                { value: "info", label: "info" },
            ],
        },
        { type: "text", key: "message", label: "Mensaje", placeholder: "Cambios guardados" },
    ],
    defaultProps: { type: "success", message: "Cambios guardados" },
    render: (props, update) => (<LazySonnerPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
    generateCode: (props) => {
        const type = asString(props, "type", "success");
        const message = asString(props, "message", "Cambios guardados");
        return `import { toast } from "sonner";\n\ntoast.${type}("${message}");`;
    },
};
/**
 * Sandbox definitions for content/structure components. They have no interactive
 * state of their own, so the controls drive copy, variants and the presence of
 * optional slots — and the generated code always matches what the preview shows.
 */
export const STRUCTURE_DEFINITIONS: Record<string, SandboxDefinition> = {
    label: labelDefinition,
    card: cardDefinition,
    breadcrumb: breadcrumbDefinition,
    table: tableDefinition,
    tabs: tabsDefinition,
    empty: emptyDefinition,
    "error-state": errorStateDefinition,
    "form-field": formFieldDefinition,
    "input-group": inputGroupDefinition,
    "data-state": dataStateDefinition,
    page: pageDefinition,
    sonner: sonnerDefinition,
};
