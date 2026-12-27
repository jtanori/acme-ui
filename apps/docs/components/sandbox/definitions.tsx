"use client";

import * as React from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { OVERLAY_DEFINITIONS } from "./definitions-overlays";
import { STRUCTURE_DEFINITIONS } from "./definitions-structure";
import { EXTRA_SANDBOX_DEFINITIONS } from "./definitions-extra";
import type { SandboxDefinition, SandboxProps } from "./types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;

const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

const quote = (value: string): string => JSON.stringify(value);

const buttonDefinition: SandboxDefinition = {
  name: "button",
  controls: [
    {
      type: "select",
      key: "variant",
      label: "Variante",
      options: [
        { value: "default", label: "default" },
        { value: "destructive", label: "destructive" },
        { value: "outline", label: "outline" },
        { value: "secondary", label: "secondary" },
        { value: "ghost", label: "ghost" },
        { value: "link", label: "link" },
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
    { type: "boolean", key: "loading", label: "Cargando" },
    { type: "boolean", key: "disabled", label: "Deshabilitado" },
  ],
  defaultProps: { variant: "default", size: "default", loading: false, disabled: false },
  render: (props) => (
    <Button
      variant={asString(props, "variant", "default") as "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"}
      size={asString(props, "size", "default") as "sm" | "default" | "lg"}
      loading={asBoolean(props, "loading")}
      disabled={asBoolean(props, "disabled") || asBoolean(props, "loading")}
      className="transition-all"
    >
      {asBoolean(props, "loading") ? "Guardando…" : "Guardar cambios"}
    </Button>
  ),
  generateCode: (props) => {
    const variant = asString(props, "variant", "default");
    const size = asString(props, "size", "default");
    const attrs = [
      `variant="${variant}"`,
      `size="${size}"`,
      asBoolean(props, "loading") ? "loading" : null,
      asBoolean(props, "disabled") ? "disabled" : null,
    ]
      .filter(Boolean)
      .join(" ");
    return `<Button ${attrs}>${asBoolean(props, "loading") ? "Guardando…" : "Guardar cambios"}</Button>`;
  },
};

const badgeDefinition: SandboxDefinition = {
  name: "badge",
  controls: [
    {
      type: "select",
      key: "variant",
      label: "Variante",
      options: [
        { value: "default", label: "default" },
        { value: "secondary", label: "secondary" },
        { value: "outline", label: "outline" },
        { value: "destructive", label: "destructive" },
        { value: "success", label: "success" },
        { value: "warning", label: "warning" },
        { value: "info", label: "info" },
      ],
    },
    { type: "text", key: "label", label: "Texto", placeholder: "Etiqueta" },
  ],
  defaultProps: { variant: "default", label: "Etiqueta" },
  render: (props) => (
    <Badge variant={asString(props, "variant", "default") as "default" | "secondary" | "outline" | "destructive" | "success" | "warning" | "info"}>
      {asString(props, "label", "Etiqueta") || "Etiqueta"}
    </Badge>
  ),
  generateCode: (props) =>
    `<Badge variant="${asString(props, "variant", "default")}">${asString(props, "label", "Etiqueta")}</Badge>`,
};

const spinnerDefinition: SandboxDefinition = {
  name: "spinner",
  controls: [
    {
      type: "select",
      key: "size",
      label: "Tamaño",
      options: [
        { value: "size-4", label: "sm (size-4)" },
        { value: "size-6", label: "md (size-6)" },
        { value: "size-8", label: "lg (size-8)" },
      ],
    },
  ],
  defaultProps: { size: "size-6" },
  render: (props) => <Spinner className={asString(props, "size", "size-6")} />,
  generateCode: (props) => `<Spinner className="${asString(props, "size", "size-6")}" />`,
};

const inputDefinition: SandboxDefinition = {
  name: "input",
  controls: [
    {
      type: "select",
      key: "type",
      label: "Tipo",
      options: [
        { value: "text", label: "text" },
        { value: "email", label: "email" },
        { value: "password", label: "password" },
      ],
    },
    { type: "text", key: "placeholder", label: "Placeholder", placeholder: "Escribe…" },
    { type: "boolean", key: "invalid", label: "Inválido" },
    { type: "boolean", key: "disabled", label: "Deshabilitado" },
  ],
  defaultProps: { type: "text", placeholder: "Escribe…", invalid: false, disabled: false },
  render: (props) => (
    <Input
      type={asString(props, "type", "text")}
      placeholder={asString(props, "placeholder", "Escribe…")}
      aria-invalid={asBoolean(props, "invalid") || undefined}
      disabled={asBoolean(props, "disabled")}
      className="max-w-xs"
    />
  ),
  generateCode: (props) => {
    const attrs = [
      `type="${asString(props, "type", "text")}"`,
      `placeholder=${quote(asString(props, "placeholder", "Escribe…"))}`,
      asBoolean(props, "invalid") ? "aria-invalid" : null,
      asBoolean(props, "disabled") ? "disabled" : null,
    ]
      .filter(Boolean)
      .join(" ");
    return `<Input ${attrs} />`;
  },
};

const textareaDefinition: SandboxDefinition = {
  name: "textarea",
  controls: [
    { type: "text", key: "placeholder", label: "Placeholder", placeholder: "Escribe…" },
    { type: "boolean", key: "invalid", label: "Inválido" },
    { type: "boolean", key: "disabled", label: "Deshabilitado" },
  ],
  defaultProps: { placeholder: "Escribe…", invalid: false, disabled: false },
  render: (props) => (
    <Textarea
      placeholder={asString(props, "placeholder", "Escribe…")}
      aria-invalid={asBoolean(props, "invalid") || undefined}
      disabled={asBoolean(props, "disabled")}
      className="max-w-xs"
    />
  ),
  generateCode: (props) => {
    const attrs = [
      `placeholder=${quote(asString(props, "placeholder", "Escribe…"))}`,
      asBoolean(props, "invalid") ? "aria-invalid" : null,
      asBoolean(props, "disabled") ? "disabled" : null,
    ]
      .filter(Boolean)
      .join(" ");
    return `<Textarea ${attrs} />`;
  },
};

const switchDefinition: SandboxDefinition = {
  name: "switch",
  controls: [
    { type: "boolean", key: "checked", label: "Activado" },
    { type: "boolean", key: "disabled", label: "Deshabilitado" },
  ],
  defaultProps: { checked: false, disabled: false },
  render: (props, update) => (
    <Switch
      checked={asBoolean(props, "checked")}
      onCheckedChange={(checked) => update("checked", checked)}
      disabled={asBoolean(props, "disabled")}
      aria-label="Notificación"
    />
  ),
  generateCode: (props) =>
    `<Switch checked={${asBoolean(props, "checked")}} onCheckedChange={...}${asBoolean(props, "disabled") ? " disabled" : ""} aria-label="Notificación" />`,
};

const checkboxDefinition: SandboxDefinition = {
  name: "checkbox",
  controls: [
    { type: "boolean", key: "checked", label: "Marcado" },
    { type: "boolean", key: "disabled", label: "Deshabilitado" },
  ],
  defaultProps: { checked: false, disabled: false },
  render: (props, update) => (
    <Checkbox
      checked={asBoolean(props, "checked")}
      onCheckedChange={(checked) => update("checked", checked === true)}
      disabled={asBoolean(props, "disabled")}
      aria-label="Aceptar"
    />
  ),
  generateCode: (props) =>
    `<Checkbox checked={${asBoolean(props, "checked")}} onCheckedChange={...}${asBoolean(props, "disabled") ? " disabled" : ""} aria-label="Aceptar" />`,
};

const selectDefinition: SandboxDefinition = {
  name: "select",
  controls: [
    {
      type: "select",
      key: "value",
      label: "Opción",
      options: [
        { value: "a", label: "Opción A" },
        { value: "b", label: "Opción B" },
        { value: "c", label: "Opción C" },
      ],
    },
    { type: "boolean", key: "disabled", label: "Deshabilitado" },
  ],
  defaultProps: { value: "a", disabled: false },
  render: (props, update) => (
    <Select
      value={asString(props, "value", "a")}
      onValueChange={(value) => update("value", value)}
      disabled={asBoolean(props, "disabled")}
    >
      <SelectTrigger aria-label="Opción" className="w-48">
        <SelectValue placeholder="Selecciona" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="a">Opción A</SelectItem>
        <SelectItem value="b">Opción B</SelectItem>
        <SelectItem value="c">Opción C</SelectItem>
      </SelectContent>
    </Select>
  ),
  generateCode: (props) =>
    `<Select value="${asString(props, "value", "a")}" onValueChange={...}${asBoolean(props, "disabled") ? " disabled" : ""}>\n  <SelectTrigger aria-label="Opción" className="w-48">\n    <SelectValue placeholder="Selecciona" />\n  </SelectTrigger>\n  <SelectContent>...</SelectContent>\n</Select>`,
};

const avatarDefinition: SandboxDefinition = {
  name: "avatar",
  controls: [{ type: "text", key: "fallback", label: "Fallback", placeholder: "AC" }],
  defaultProps: { fallback: "AC" },
  render: (props) => (
    <Avatar>
      <AvatarFallback>{asString(props, "fallback", "AC") || "AC"}</AvatarFallback>
    </Avatar>
  ),
  generateCode: (props) =>
    `<Avatar>\n  <AvatarFallback>${asString(props, "fallback", "AC") || "AC"}</AvatarFallback>\n</Avatar>`,
};

const kbdDefinition: SandboxDefinition = {
  name: "kbd",
  controls: [
    {
      type: "select",
      key: "variant",
      label: "Variante",
      options: [
        { value: "default", label: "default" },
        { value: "inverted", label: "inverted" },
      ],
    },
    { type: "text", key: "label", label: "Texto", placeholder: "⌘K" },
  ],
  defaultProps: { variant: "default", label: "⌘K" },
  render: (props) => (
    <Kbd variant={asString(props, "variant", "default") as "default" | "inverted"}>
      {asString(props, "label", "⌘K") || "⌘K"}
    </Kbd>
  ),
  generateCode: (props) =>
    `<Kbd variant="${asString(props, "variant", "default")}">${asString(props, "label", "⌘K")}</Kbd>`,
};

const separatorDefinition: SandboxDefinition = {
  name: "separator",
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
  ],
  defaultProps: { orientation: "horizontal" },
  render: (props) => {
    const vertical = asString(props, "orientation", "horizontal") === "vertical";
    return (
      <div className={vertical ? "flex h-20 items-center" : "w-full max-w-xs"}>
        <Separator orientation={vertical ? "vertical" : "horizontal"} />
      </div>
    );
  },
  generateCode: (props) => `<Separator orientation="${asString(props, "orientation", "horizontal")}" />`,
};

const skeletonDefinition: SandboxDefinition = {
  name: "skeleton",
  controls: [
    {
      type: "select",
      key: "shape",
      label: "Forma",
      options: [
        { value: "line", label: "línea" },
        { value: "avatar", label: "avatar" },
        { value: "block", label: "bloque" },
      ],
    },
  ],
  defaultProps: { shape: "line" },
  render: (props) => {
    const shape = asString(props, "shape", "line");
    if (shape === "avatar") return <Skeleton className="size-10 rounded-full" />;
    if (shape === "block") return <Skeleton className="h-24 w-56" />;
    return <Skeleton className="h-4 w-56" />;
  },
  generateCode: (props) => {
    const shape = asString(props, "shape", "line");
    const className = shape === "avatar" ? "size-10 rounded-full" : shape === "block" ? "h-24 w-56" : "h-4 w-56";
    return `<Skeleton className="${className}" />`;
  },
};

export const SANDBOX_DEFINITIONS: Record<string, SandboxDefinition> = {
  ...STRUCTURE_DEFINITIONS,
  ...OVERLAY_DEFINITIONS,
  ...EXTRA_SANDBOX_DEFINITIONS,
  button: buttonDefinition,
  badge: badgeDefinition,
  spinner: spinnerDefinition,
  input: inputDefinition,
  textarea: textareaDefinition,
  switch: switchDefinition,
  checkbox: checkboxDefinition,
  select: selectDefinition,
  avatar: avatarDefinition,
  kbd: kbdDefinition,
  separator: separatorDefinition,
  skeleton: skeletonDefinition,
};
