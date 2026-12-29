"use client";

import * as React from "react";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Badge } from "@/components/ui/badge";
import { SettingsLayout, type SettingsLayoutSection } from "@/components/ui/settings-layout";
import { formatMessage } from "@/lib/utils";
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

export type SettingsAppearance = "light" | "dark" | "system";

export type SettingsNotifications = {
  emailUpdates: boolean;
  mentions: boolean;
  weeklyDigest: boolean;
};

export type SettingsValues = {
  name: string;
  description: string;
  email?: string;
  role?: string;
  billingEmail?: string;
  notifications?: SettingsNotifications;
  appearance?: SettingsAppearance;
  /** Densidad vertical de la interfaz en porcentaje (0–100). Default: 50. */
  density?: number;
};

/** Consumer-provided section replacing the default model (nav + card). */
export type SettingsSection = SettingsLayoutSection;

export type SettingsMessages = {
  pageTitle: string;
  pageDescription: string;
  profileLabel: string;
  profileDescription: string;
  changeAvatar: string;
  remove: string;
  nameLabel: string;
  emailLabel: string;
  roleLabel: string;
  rolePlaceholder: string;
  bioLabel: string;
  bioPlaceholder: string;
  accountLabel: string;
  accountDescription: string;
  accountEmailLabel: string;
  accountEmailHint: string;
  currentRoleLabel: string;
  noRolePlaceholder: string;
  notificationsLabel: string;
  notificationsDescription: string;
  notificationEmailTitle: string;
  notificationEmailDescription: string;
  notificationMentionsTitle: string;
  notificationMentionsDescription: string;
  notificationDigestTitle: string;
  notificationDigestDescription: string;
  appearanceLabel: string;
  appearanceDescription: string;
  appearanceAria: string;
  themeLight: string;
  themeDark: string;
  themeSystem: string;
  densityLabel: string;
  densityHint: string;
  densityValue: string;
  billingLabel: string;
  billingDescription: string;
  planName: string;
  planMeta: string;
  planBadge: string;
  storageLabel: string;
  storageValue: string;
  storageAria: string;
  storageHint: string;
  billingEmailLabel: string;
  dangerLabel: string;
  dangerDescription: string;
  deleteWorkspace: string;
  deleteWorkspaceTitle: string;
  deleteWorkspaceDescription: string;
  cancel: string;
  deleteConfirm: string;
};

export const defaultSettingsMessages: SettingsMessages = {
  pageTitle: "Configuración",
  pageDescription: "Gestiona la información general del workspace.",
  profileLabel: "Perfil",
  profileDescription: "Tu nombre, correo y rol visibles para el equipo.",
  changeAvatar: "Cambiar avatar",
  remove: "Eliminar",
  nameLabel: "Nombre",
  emailLabel: "Correo electrónico",
  roleLabel: "Rol / Cargo",
  rolePlaceholder: "Administrador",
  bioLabel: "Bio",
  bioPlaceholder: "Cuéntanos algo sobre ti o el workspace…",
  accountLabel: "Cuenta",
  accountDescription: "Correo de acceso y rol dentro del workspace.",
  accountEmailLabel: "Correo de la cuenta",
  accountEmailHint: "Lo usamos para notificaciones de seguridad.",
  currentRoleLabel: "Rol actual",
  noRolePlaceholder: "Sin rol asignado",
  notificationsLabel: "Notificaciones",
  notificationsDescription: "Elige qué correos quieres recibir.",
  notificationEmailTitle: "Actualizaciones por correo",
  notificationEmailDescription: "Cambios importantes del workspace y de tu plan.",
  notificationMentionsTitle: "Menciones",
  notificationMentionsDescription: "Cuando alguien te mencione en un comentario.",
  notificationDigestTitle: "Resumen semanal",
  notificationDigestDescription: "Un correo cada lunes con la actividad del equipo.",
  appearanceLabel: "Apariencia",
  appearanceDescription: "Tema visual de la interfaz.",
  appearanceAria: "Tema de apariencia",
  themeLight: "Claro",
  themeDark: "Oscuro",
  themeSystem: "Sistema",
  densityLabel: "Densidad de la interfaz",
  densityHint: "Cuánto espacio vertical deja cada fila de las tablas y listas.",
  densityValue: "{value}% de densidad",
  billingLabel: "Facturación",
  billingDescription: "Plan actual y correo de cobro.",
  planName: "Plan Pro",
  planMeta: "Renovación mensual · 48 usuarios",
  planBadge: "Pro",
  storageLabel: "Almacenamiento",
  storageValue: "6,4 GB de 10 GB",
  storageAria: "Almacenamiento del plan: 6,4 GB de 10 GB (64%)",
  storageHint: "Los archivos adjuntos de los últimos 90 días cuentan para la cuota.",
  billingEmailLabel: "Email de facturación",
  dangerLabel: "Zona de peligro",
  dangerDescription: "Eliminar el workspace es irreversible.",
  deleteWorkspace: "Eliminar workspace",
  deleteWorkspaceTitle: "¿Eliminar workspace?",
  deleteWorkspaceDescription: "Esta acción es irreversible. Se eliminarán todos los proyectos y datos asociados.",
  cancel: "Cancelar",
  deleteConfirm: "Eliminar definitivamente",
};

function resolveSettingsMessages(messages?: Partial<SettingsMessages>): SettingsMessages {
  return { ...defaultSettingsMessages, ...messages };
}

type SettingsBlockProps = {
  initialValues: SettingsValues;
  onSave: (values: SettingsValues) => void | Promise<void>;
  onDelete?: () => void;
  /** Replace the default section model entirely. */
  sections?: SettingsSection[];
  /** Enables the "Cambiar avatar" action in the default Perfil section. */
  onAvatarChange?: () => void;
  /** Enables the "Eliminar" avatar action in the default Perfil section. */
  onAvatarRemove?: () => void;
  /** Pale-red danger-card surface (`bg-destructive/10`). Default: true. */
  dangerTint?: boolean;
  messages?: Partial<SettingsMessages>;
};

const defaultNotifications: SettingsNotifications = {
  emailUpdates: true,
  mentions: true,
  weeklyDigest: false,
};

function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.charAt(0) ?? "";
  const last = words.length > 1 ? (words[words.length - 1]?.charAt(0) ?? "") : "";
  return `${first}${last}`.toUpperCase() || "?";
}

export function SettingsBlock({
  initialValues,
  onSave,
  onDelete,
  sections,
  onAvatarChange,
  onAvatarRemove,
  dangerTint = true,
  messages,
}: SettingsBlockProps) {
  const t = resolveSettingsMessages(messages);
  const [values, setValues] = React.useState(initialValues);
  const [savedValues, setSavedValues] = React.useState(initialValues);
  const [saving, setSaving] = React.useState(false);

  const isDirty = JSON.stringify(values) !== JSON.stringify(savedValues);

  const notifications: SettingsNotifications = {
    ...defaultNotifications,
    ...(values.notifications ?? {}),
  };
  const appearance: SettingsAppearance = values.appearance ?? "light";
  const density = values.density ?? 50;

  const updateNotifications = (patch: Partial<SettingsNotifications>) => {
    setValues((current) => ({
      ...current,
      notifications: { ...defaultNotifications, ...(current.notifications ?? {}), ...patch },
    }));
  };

  const notificationRows: Array<{
    key: keyof SettingsNotifications;
    title: string;
    description: string;
  }> = [
    {
      key: "emailUpdates",
      title: t.notificationEmailTitle,
      description: t.notificationEmailDescription,
    },
    {
      key: "mentions",
      title: t.notificationMentionsTitle,
      description: t.notificationMentionsDescription,
    },
    {
      key: "weeklyDigest",
      title: t.notificationDigestTitle,
      description: t.notificationDigestDescription,
    },
  ];

  const appearancePreviews: Record<SettingsAppearance, React.ReactNode> = {
    light: (
      <div className="flex h-16 overflow-hidden rounded-md border bg-background" aria-hidden="true">
        <div className="w-1/3 bg-muted" />
        <div className="flex-1 space-y-2 p-2">
          <div className="h-2 rounded-full bg-muted" />
          <div className="h-2 w-2/3 rounded-full bg-muted" />
        </div>
      </div>
    ),
    dark: (
      <div className="flex h-16 overflow-hidden rounded-md border bg-foreground" aria-hidden="true">
        <div className="w-1/3 bg-background/10" />
        <div className="flex-1 space-y-2 p-2">
          <div className="h-2 rounded-full bg-background/25" />
          <div className="h-2 w-2/3 rounded-full bg-background/25" />
        </div>
      </div>
    ),
    system: (
      <div className="flex h-16 overflow-hidden rounded-md border" aria-hidden="true">
        <div className="flex flex-1 items-center bg-background p-2">
          <div className="h-2 w-full rounded-full bg-muted" />
        </div>
        <div className="flex flex-1 items-center bg-foreground p-2">
          <div className="h-2 w-full rounded-full bg-background/30" />
        </div>
      </div>
    ),
  };

  const appearanceOptions: Array<{ value: SettingsAppearance; label: string }> = [
    { value: "light", label: t.themeLight },
    { value: "dark", label: t.themeDark },
    { value: "system", label: t.themeSystem },
  ];

  const defaultSections: SettingsSection[] = [
    {
      id: "perfil",
      label: t.profileLabel,
      description: t.profileDescription,
      content: (
        <div className="grid gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar className="size-16 border">
              <AvatarFallback className="text-lg">{initialsOf(values.name)}</AvatarFallback>
            </Avatar>
            <div className="flex flex-wrap gap-2">
              {onAvatarChange ? (
                <Button type="button" variant="outline" size="sm" onClick={onAvatarChange}>
                  {t.changeAvatar}
                </Button>
              ) : null}
              {onAvatarRemove ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={onAvatarRemove}
                >
                  {t.remove}
                </Button>
              ) : null}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={t.nameLabel} required>
              <Input
                required
                value={values.name}
                onChange={(event) => setValues({ ...values, name: event.target.value })}
              />
            </FormField>
            <FormField label={t.emailLabel}>
              <Input
                type="email"
                value={values.email ?? ""}
                onChange={(event) => setValues({ ...values, email: event.target.value })}
              />
            </FormField>
            <FormField label={t.roleLabel}>
              <Input
                value={values.role ?? ""}
                placeholder={t.rolePlaceholder}
                onChange={(event) => setValues({ ...values, role: event.target.value })}
              />
            </FormField>
          </div>
          <FormField label={t.bioLabel}>
            <Textarea
              rows={3}
              value={values.description}
              placeholder={t.bioPlaceholder}
              onChange={(event) => setValues({ ...values, description: event.target.value })}
            />
          </FormField>
        </div>
      ),
    },
    {
      id: "cuenta",
      label: t.accountLabel,
      description: t.accountDescription,
      content: (
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label={t.accountEmailLabel}
            hint={t.accountEmailHint}
          >
            <Input
              type="email"
              value={values.email ?? ""}
              onChange={(event) => setValues({ ...values, email: event.target.value })}
            />
          </FormField>
          <FormField label={t.currentRoleLabel}>
            <Input
              value={values.role ?? ""}
              placeholder={t.noRolePlaceholder}
              onChange={(event) => setValues({ ...values, role: event.target.value })}
            />
          </FormField>
        </div>
      ),
    },
    {
      id: "notificaciones",
      label: t.notificationsLabel,
      description: t.notificationsDescription,
      content: (
        <div className="divide-y">
          {notificationRows.map((row) => (
            <div key={row.key} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="text-sm font-medium">{row.title}</p>
                <p className="text-xs text-muted-foreground">{row.description}</p>
              </div>
              <Switch
                checked={notifications[row.key]}
                onCheckedChange={(checked) => updateNotifications({ [row.key]: checked })}
                aria-label={row.title}
              />
            </div>
          ))}
        </div>
      ),
    },
    {
      id: "apariencia",
      label: t.appearanceLabel,
      description: t.appearanceDescription,
      content: (
        <div className="grid gap-5">
          <ToggleGroup
            type="single"
            value={appearance}
            onValueChange={(next) => {
              if (!next) return;
              setValues({ ...values, appearance: next as SettingsAppearance });
            }}
            variant="outline"
            aria-label={t.appearanceAria}
            className="grid gap-3 sm:grid-cols-3"
          >
            {appearanceOptions.map((option) => (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                className="h-auto flex-col items-stretch justify-start gap-2 p-3 text-left"
              >
                {appearancePreviews[option.value]}
                <span className="block text-sm font-medium">{option.label}</span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <FormField
            label={t.densityLabel}
            hint={t.densityHint}
          >
            <div className="grid gap-2">
              <Slider
                value={[density]}
                onValueChange={([next]) => setValues({ ...values, density: next })}
                min={0}
                max={100}
                step={10}
                aria-label={t.densityLabel}
              />
              <span className="text-xs text-muted-foreground tabular-nums">
                {formatMessage(t.densityValue, { value: density })}
              </span>
            </div>
          </FormField>
        </div>
      ),
    },
    {
      id: "facturacion",
      label: t.billingLabel,
      description: t.billingDescription,
      content: (
        <div className="grid gap-4">
          <div className="flex items-center justify-between gap-4 rounded-lg border p-4">
            <div>
              <p className="text-sm font-medium">{t.planName}</p>
              <p className="text-xs text-muted-foreground">{t.planMeta}</p>
            </div>
            <Badge>{t.planBadge}</Badge>
          </div>
          <div className="grid gap-2 rounded-lg border p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">{t.storageLabel}</span>
              <span className="tabular-nums text-muted-foreground">{t.storageValue}</span>
            </div>
            <Progress value={64} aria-label={t.storageAria} />
            <p className="text-xs text-muted-foreground">{t.storageHint}</p>
          </div>
          <FormField label={t.billingEmailLabel}>
            <Input
              type="email"
              value={values.billingEmail ?? ""}
              onChange={(event) => setValues({ ...values, billingEmail: event.target.value })}
            />
          </FormField>
        </div>
      ),
    },
  ];

  const dangerSection: SettingsSection | null = onDelete
    ? {
        id: "danger",
        label: t.dangerLabel,
        description: t.dangerDescription,
        danger: true,
        content: (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">{t.deleteWorkspace}</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t.deleteWorkspaceTitle}</AlertDialogTitle>
                <AlertDialogDescription>{t.deleteWorkspaceDescription}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={onDelete}>
                  {t.remove} definitivamente
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ),
      }
    : null;

  const renderedSections: SettingsSection[] =
    sections ?? [...defaultSections, ...(dangerSection ? [dangerSection] : [])];

  async function save() {
    setSaving(true);
    try {
      await onSave(values);
      setSavedValues(values);
    } finally {
      setSaving(false);
    }
  }

  return (
    <SettingsLayout
      title={t.pageTitle}
      description={t.pageDescription}
      sections={renderedSections}
      dirty={isDirty}
      saving={saving}
      onSave={save}
      onDiscard={() => setValues(savedValues)}
      dangerTint={dangerTint}
    />
  );
}
