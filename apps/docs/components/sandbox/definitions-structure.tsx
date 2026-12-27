"use client";

import * as React from "react";
import { Eye, EyeOff, Inbox, Search } from "lucide-react";
import { toast } from "sonner";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DataState } from "@/components/ui/data-state";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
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
import { PageActions, PageContainer, PageDescription, PageHeader, PageTitle } from "@/components/ui/page";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { SandboxDefinition, SandboxProps } from "./types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;

const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

const labelDefinition: SandboxDefinition = {
  name: "label",
  controls: [{ type: "text", key: "text", label: "Texto", placeholder: "Correo electrónico" }],
  defaultProps: { text: "Correo electrónico" },
  render: (props) => (
    <div className="grid w-full max-w-xs gap-2">
      <Label htmlFor="sandbox-label-input">{asString(props, "text", "Correo electrónico")}</Label>
      <Input id="sandbox-label-input" placeholder="tu@correo.com" />
    </div>
  ),
  generateCode: (props) =>
    `<Label htmlFor="email">${asString(props, "text", "Correo electrónico")}</Label>\n<Input id="email" placeholder="tu@correo.com" />`,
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
  render: (props) => {
    const variant = asString(props, "variant", "default") as "default" | "interactive";
    return (
      <Card variant={variant} className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>{asString(props, "title", "Resumen del mes")}</CardTitle>
          {asBoolean(props, "description") ? (
            <CardDescription>12 pedidos · 4 pendientes de envío.</CardDescription>
          ) : null}
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          El contenido va en <code className="font-mono text-xs">CardContent</code>.
        </CardContent>
        {asBoolean(props, "footer") ? (
          <CardFooter>
            <Button size="sm" variant={variant === "interactive" ? "default" : "outline"}>
              Ver detalle
            </Button>
          </CardFooter>
        ) : null}
      </Card>
    );
  },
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
  render: (props) => (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Inicio</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        {asBoolean(props, "collapsed") ? (
          <>
            <BreadcrumbItem>
              <BreadcrumbEllipsis />
            </BreadcrumbItem>
            <BreadcrumbSeparator />
          </>
        ) : (
          <>
            <BreadcrumbItem>
              <BreadcrumbLink href="#">Panel</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
          </>
        )}
        <BreadcrumbItem>
          <BreadcrumbPage>{asString(props, "current", "Usuarios")}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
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
  render: (props) => {
    const count = Number(asString(props, "rows", "2"));
    const rows = Array.from({ length: count }, (_, index) => ({
      name: ["Lucía Fernández", "Marco Ruiz", "Carmen Ortiz", "Diego Salas"][index] ?? `Persona ${index + 1}`,
      role: index % 2 === 0 ? "Administrador" : "Editor",
    }));
    return (
      <Table>
        {asBoolean(props, "caption") ? <TableCaption>Miembros del equipo.</TableCaption> : null}
        <TableHeader>
          <TableRow>
            <TableHead>Usuario</TableHead>
            <TableHead>Rol</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.name}>
              <TableCell>{row.name}</TableCell>
              <TableCell className="text-muted-foreground">{row.role}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  },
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
  render: (props) => {
    const variant = asString(props, "variant", "segmented") as "segmented" | "underline";
    const count = Number(asString(props, "count", "3"));
    return (
      <Tabs defaultValue="cuenta" className="w-full max-w-md">
        <TabsList variant={variant}>
          <TabsTrigger value="cuenta">Cuenta</TabsTrigger>
          <TabsTrigger value="equipo">Equipo</TabsTrigger>
          {count === 3 ? <TabsTrigger value="facturacion">Facturación</TabsTrigger> : null}
        </TabsList>
        <TabsContent value="cuenta" className="text-sm text-muted-foreground">
          Ajustes de la cuenta.
        </TabsContent>
        <TabsContent value="equipo" className="text-sm text-muted-foreground">
          Miembros del equipo.
        </TabsContent>
        {count === 3 ? (
          <TabsContent value="facturacion" className="text-sm text-muted-foreground">
            Facturas y método de pago.
          </TabsContent>
        ) : null}
      </Tabs>
    );
  },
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
  render: (props) => {
    const variant = asString(props, "variant", "default") as "default" | "compact";
    return (
      <Empty variant={variant} className="w-full max-w-md">
        <EmptyMedia variant="icon">
          <Inbox aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>{asString(props, "title", "Sin resultados")}</EmptyTitle>
        <EmptyDescription>Prueba con otros filtros o crea el primer elemento.</EmptyDescription>
        {asBoolean(props, "action") ? (
          <EmptyContent className={variant === "compact" ? "ml-auto" : undefined}>
            <Button size="sm">Crear elemento</Button>
          </EmptyContent>
        ) : null}
      </Empty>
    );
  },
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
  render: (props, update) => {
    const variant = asString(props, "variant", "default") as "default" | "compact";
    return (
      <ErrorState
        variant={variant}
        title={asString(props, "title", "No se pudieron cargar los datos")}
        description="La conexión se interrumpió. Vuelve a intentarlo."
        code={asBoolean(props, "code") ? "E_NETWORK_503" : undefined}
        retrying={asBoolean(props, "retrying")}
        onRetry={
          asBoolean(props, "retry")
            ? () => update("retrying", true)
            : undefined
        }
        className="w-full max-w-md"
      />
    );
  },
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
  render: (props) => {
    const hint = asString(props, "hint", "");
    const error = asString(props, "error", "");
    return (
      <div className="w-full max-w-sm">
        <FormField
          label={asString(props, "label", "Correo electrónico")}
          hint={hint || undefined}
          error={error || undefined}
          required={asBoolean(props, "required")}
        >
          <Input placeholder="tu@correo.com" aria-invalid={error ? true : undefined} />
        </FormField>
      </div>
    );
  },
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
  render: (props, update) => {
    const revealed = asBoolean(props, "revealed");
    return (
      <div className="grid w-full max-w-sm gap-4">
        <InputGroup>
          {asBoolean(props, "leading") ? (
            <InputGroupAddon>
              <Search aria-hidden="true" />
            </InputGroupAddon>
          ) : null}
          <InputGroupInput
            type="search"
            placeholder={asString(props, "placeholder", "Buscar componentes…")}
            aria-label="Buscar componentes"
          />
          {asBoolean(props, "kbd") ? (
            <InputGroupAddon align="end">
              <Kbd>⌘K</Kbd>
            </InputGroupAddon>
          ) : null}
        </InputGroup>

        {asBoolean(props, "password") ? (
          <FormField label="Contraseña" hint="Mínimo 8 caracteres.">
            <InputGroup>
              <InputGroupInput
                type={revealed ? "text" : "password"}
                defaultValue="acme-ui"
                autoComplete="current-password"
              />
              <InputGroupAddon align="end">
                <InputGroupButton
                  aria-label={revealed ? "Ocultar contraseña" : "Mostrar contraseña"}
                  aria-pressed={revealed}
                  onClick={() => update("revealed", !revealed)}
                >
                  {revealed ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </FormField>
        ) : null}
      </div>
    );
  },
  generateCode: (props) => {
    const placeholder = asString(props, "placeholder", "Buscar componentes…");
    const leading = asBoolean(props, "leading")
      ? '  <InputGroupAddon><Search /></InputGroupAddon>\n'
      : "";
    const trailing = asBoolean(props, "kbd")
      ? '  <InputGroupAddon align="end"><Kbd>⌘K</Kbd></InputGroupAddon>\n'
      : "";
    const search = `<InputGroup>\n${leading}  <InputGroupInput type="search" placeholder="${placeholder}" />\n${trailing}</InputGroup>`;
    if (!asBoolean(props, "password")) return search;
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
  render: (props, update) => {
    const status = asString(props, "status", "success") as "pending" | "error" | "success";
    const rows = asBoolean(props, "empty") ? [] : ["Elemento 1", "Elemento 2", "Elemento 3"];
    return (
      <div className="w-full max-w-sm">
        <DataState
          status={status}
          data={rows}
          isEmpty={(data: string[]) => data.length === 0}
          onRetry={() => update("status", "pending")}
        >
          {(data: string[]) => (
            <ul className="grid gap-2 text-sm text-muted-foreground">
              {data.map((item) => (
                <li key={item} className="rounded-md border border-border px-3 py-2">
                  {item}
                </li>
              ))}
            </ul>
          )}
        </DataState>
      </div>
    );
  },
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
  render: (props) => (
    <PageContainer className="w-full max-w-lg p-0">
      <PageHeader>
        <div>
          <PageTitle>{asString(props, "title", "Proyectos")}</PageTitle>
          <PageDescription>{asString(props, "description", "3 activos · 1 archivado.")}</PageDescription>
        </div>
        {asBoolean(props, "actions") ? (
          <PageActions>
            <Button variant="outline" size="sm">
              Exportar
            </Button>
            <Button size="sm">Nuevo proyecto</Button>
          </PageActions>
        ) : null}
      </PageHeader>
    </PageContainer>
  ),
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
  render: (props, update) => {
    const type = asString(props, "type", "success") as "success" | "error" | "warning" | "info";
    const message = asString(props, "message", "Cambios guardados");
    return (
      <div className="grid justify-items-center gap-3 text-center">
        <Button
          onClick={() => {
            if (type === "error") toast.error(message);
            else if (type === "warning") toast.warning(message);
            else if (type === "info") toast.info(message);
            else toast.success(message);
            update("lastFired", type);
          }}
        >
          Lanzar toast
        </Button>
        <p className="text-xs text-muted-foreground">
          El <code className="font-mono">Toaster</code> vive en el layout, así que el toast es real.
        </p>
      </div>
    );
  },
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
