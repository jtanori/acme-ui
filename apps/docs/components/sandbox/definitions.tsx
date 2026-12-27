"use client";

import * as React from "react";
import type { SandboxDefinition, SandboxProps, SandboxUpdate } from "./types";
import { OVERLAY_DEFINITIONS } from "./definitions-overlays";
import { STRUCTURE_DEFINITIONS } from "./definitions-structure";
import { EXTRA_SANDBOX_DEFINITIONS } from "./definitions-extra";

const LazyButtonPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/button-preview").then((module) => ({ default: module.ButtonPreview }))
);
const LazyBadgePreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/badge-preview").then((module) => ({ default: module.BadgePreview }))
);
const LazySpinnerPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/spinner-preview").then((module) => ({ default: module.SpinnerPreview }))
);
const LazyInputPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/input-preview").then((module) => ({ default: module.InputPreview }))
);
const LazyTextareaPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/textarea-preview").then((module) => ({ default: module.TextareaPreview }))
);
const LazySwitchPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/switch-preview").then((module) => ({ default: module.SwitchPreview }))
);
const LazyCheckboxPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/checkbox-preview").then((module) => ({ default: module.CheckboxPreview }))
);
const LazySelectPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/select-preview").then((module) => ({ default: module.SelectPreview }))
);
const LazyAvatarPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/avatar-preview").then((module) => ({ default: module.AvatarPreview }))
);
const LazyKbdPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/kbd-preview").then((module) => ({ default: module.KbdPreview }))
);
const LazySeparatorPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/separator-preview").then((module) => ({ default: module.SeparatorPreview }))
);
const LazySkeletonPreview: React.LazyExoticComponent<React.ComponentType<{ previewProps: SandboxProps; update: SandboxUpdate }>> = React.lazy(() =>
  import("./previews/skeleton-preview").then((module) => ({ default: module.SkeletonPreview }))
);

const asString = (props: SandboxProps, key: string, fallback: string): string => typeof props[key] === "string" ? (props[key] as string) : fallback;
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
    render: (props, update) => (<LazyButtonPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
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
                { value: "defaultSoft", label: "defaultSoft" },
                { value: "secondarySoft", label: "secondarySoft" },
                { value: "destructiveSoft", label: "destructiveSoft" },
                { value: "successSoft", label: "successSoft" },
                { value: "warningSoft", label: "warningSoft" },
                { value: "infoSoft", label: "infoSoft" },
            ],
        },
        {
            type: "select",
            key: "radius",
            label: "Radio",
            options: [
                { value: "default", label: "Por defecto" },
                { value: "rounded-md", label: "rounded-md (override)" },
            ],
        },
        { type: "text", key: "label", label: "Texto", placeholder: "Etiqueta" },
    ],
    defaultProps: { variant: "default", radius: "default", label: "Etiqueta" },
    render: (props, update) => (<LazyBadgePreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
    generateCode: (props) => {
        const radius = asString(props, "radius", "default") === "rounded-md" ? ' className="rounded-md"' : "";
        return `<Badge variant="${asString(props, "variant", "default")}"${radius}>${asString(props, "label", "Etiqueta")}</Badge>`;
    },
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
    render: (props, update) => (<LazySpinnerPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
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
    render: (props, update) => (<LazyInputPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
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
    render: (props, update) => (<LazyTextareaPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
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
    render: (props, update) => (<LazySwitchPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
    generateCode: (props) => `<Switch checked={${asBoolean(props, "checked")}} onCheckedChange={...}${asBoolean(props, "disabled") ? " disabled" : ""} aria-label="Notificación" />`,
};
const checkboxDefinition: SandboxDefinition = {
    name: "checkbox",
    controls: [
        { type: "boolean", key: "checked", label: "Marcado" },
        { type: "boolean", key: "disabled", label: "Deshabilitado" },
    ],
    defaultProps: { checked: false, disabled: false },
    render: (props, update) => (<LazyCheckboxPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
    generateCode: (props) => `<Checkbox checked={${asBoolean(props, "checked")}} onCheckedChange={...}${asBoolean(props, "disabled") ? " disabled" : ""} aria-label="Aceptar" />`,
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
    render: (props, update) => (<LazySelectPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
    generateCode: (props) => `<Select value="${asString(props, "value", "a")}" onValueChange={...}${asBoolean(props, "disabled") ? " disabled" : ""}>\n  <SelectTrigger aria-label="Opción" className="w-48">\n    <SelectValue placeholder="Selecciona" />\n  </SelectTrigger>\n  <SelectContent>...</SelectContent>\n</Select>`,
};
const avatarDefinition: SandboxDefinition = {
    name: "avatar",
    controls: [{ type: "text", key: "fallback", label: "Fallback", placeholder: "AC" }],
    defaultProps: { fallback: "AC" },
    render: (props, update) => (<LazyAvatarPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
    generateCode: (props) => `<Avatar>\n  <AvatarFallback>${asString(props, "fallback", "AC") || "AC"}</AvatarFallback>\n</Avatar>`,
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
    render: (props, update) => (<LazyKbdPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
    generateCode: (props) => `<Kbd variant="${asString(props, "variant", "default")}">${asString(props, "label", "⌘K")}</Kbd>`,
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
    render: (props, update) => (<LazySeparatorPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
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
    render: (props, update) => (<LazySkeletonPreview key={JSON.stringify(props)} previewProps={props} update={update}/>),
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
