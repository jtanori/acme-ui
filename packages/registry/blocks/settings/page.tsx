"use client";

import * as React from "react";
import {
  PageContainer,
  PageDescription,
  PageHeader,
  PageTitle,
} from "@/components/ui/page";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
export type SettingsSection = {
  id: string;
  label: string;
  description?: string;
  content: React.ReactNode;
  danger?: boolean;
};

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
}: SettingsBlockProps) {
  const [values, setValues] = React.useState(initialValues);
  const [savedValues, setSavedValues] = React.useState(initialValues);
  const [saving, setSaving] = React.useState(false);
  const [activeSection, setActiveSection] = React.useState<string | undefined>(undefined);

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
      title: "Actualizaciones por correo",
      description: "Cambios importantes del workspace y de tu plan.",
    },
    {
      key: "mentions",
      title: "Menciones",
      description: "Cuando alguien te mencione en un comentario.",
    },
    {
      key: "weeklyDigest",
      title: "Resumen semanal",
      description: "Un correo cada lunes con la actividad del equipo.",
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
    { value: "light", label: "Claro" },
    { value: "dark", label: "Oscuro" },
    { value: "system", label: "Sistema" },
  ];

  const defaultSections: SettingsSection[] = [
    {
      id: "perfil",
      label: "Perfil",
      description: "Tu nombre, correo y rol visibles para el equipo.",
      content: (
        <div className="grid gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar className="size-16 border">
              <AvatarFallback className="text-lg">{initialsOf(values.name)}</AvatarFallback>
            </Avatar>
            <div className="flex flex-wrap gap-2">
              {onAvatarChange ? (
                <Button type="button" variant="outline" size="sm" onClick={onAvatarChange}>
                  Cambiar avatar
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
                  Eliminar
                </Button>
              ) : null}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Nombre" required>
              <Input
                required
                value={values.name}
                onChange={(event) => setValues({ ...values, name: event.target.value })}
              />
            </FormField>
            <FormField label="Correo electrónico">
              <Input
                type="email"
                value={values.email ?? ""}
                onChange={(event) => setValues({ ...values, email: event.target.value })}
              />
            </FormField>
            <FormField label="Rol / Cargo">
              <Input
                value={values.role ?? ""}
                placeholder="Administrador"
                onChange={(event) => setValues({ ...values, role: event.target.value })}
              />
            </FormField>
          </div>
          <FormField label="Bio">
            <Textarea
              rows={3}
              value={values.description}
              placeholder="Cuéntanos algo sobre ti o el workspace…"
              onChange={(event) => setValues({ ...values, description: event.target.value })}
            />
          </FormField>
        </div>
      ),
    },
    {
      id: "cuenta",
      label: "Cuenta",
      description: "Correo de acceso y rol dentro del workspace.",
      content: (
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Correo de la cuenta"
            hint="Lo usamos para notificaciones de seguridad."
          >
            <Input
              type="email"
              value={values.email ?? ""}
              onChange={(event) => setValues({ ...values, email: event.target.value })}
            />
          </FormField>
          <FormField label="Rol actual">
            <Input
              value={values.role ?? ""}
              placeholder="Sin rol asignado"
              onChange={(event) => setValues({ ...values, role: event.target.value })}
            />
          </FormField>
        </div>
      ),
    },
    {
      id: "notificaciones",
      label: "Notificaciones",
      description: "Elige qué correos quieres recibir.",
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
      label: "Apariencia",
      description: "Tema visual de la interfaz.",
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
            aria-label="Tema de apariencia"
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
            label="Densidad de la interfaz"
            hint="Cuánto espacio vertical deja cada fila de las tablas y listas."
          >
            <div className="grid gap-2">
              <Slider
                value={[density]}
                onValueChange={([next]) => setValues({ ...values, density: next })}
                min={0}
                max={100}
                step={10}
                aria-label="Densidad de la interfaz"
              />
              <span className="text-xs text-muted-foreground tabular-nums">{density}% de densidad</span>
            </div>
          </FormField>
        </div>
      ),
    },
    {
      id: "facturacion",
      label: "Facturación",
      description: "Plan actual y correo de cobro.",
      content: (
        <div className="grid gap-4">
          <div className="flex items-center justify-between gap-4 rounded-lg border p-4">
            <div>
              <p className="text-sm font-medium">Plan Pro</p>
              <p className="text-xs text-muted-foreground">Renovación mensual · 48 usuarios</p>
            </div>
            <Badge>Pro</Badge>
          </div>
          <div className="grid gap-2 rounded-lg border p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Almacenamiento</span>
              <span className="tabular-nums text-muted-foreground">6,4 GB de 10 GB</span>
            </div>
            <Progress value={64} aria-label="Almacenamiento del plan: 6,4 GB de 10 GB (64%)" />
            <p className="text-xs text-muted-foreground">
              Los archivos adjuntos de los últimos 90 días cuentan para la cuota.
            </p>
          </div>
          <FormField label="Email de facturación">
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
        label: "Zona de peligro",
        description: "Eliminar el workspace es irreversible.",
        danger: true,
        content: (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">Eliminar workspace</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Eliminar workspace?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta acción es irreversible. Se eliminarán todos los proyectos y datos asociados.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={onDelete}>
                  Eliminar definitivamente
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ),
      }
    : null;

  const renderedSections: SettingsSection[] =
    sections ?? [...defaultSections, ...(dangerSection ? [dangerSection] : [])];

  const sectionIdsKey = renderedSections.map((section) => section.id).join(",");

  React.useEffect(() => {
    const ids = sectionIdsKey.split(",").filter(Boolean);
    if (ids.length === 0) return;
    setActiveSection((current) => current ?? ids[0]);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );

    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [sectionIdsKey]);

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
    <PageContainer className="max-w-4xl">
      <PageHeader>
        <div>
          <PageTitle>Configuración</PageTitle>
          <PageDescription>Gestiona la información general del workspace.</PageDescription>
        </div>
      </PageHeader>

      <div className="grid gap-8 md:grid-cols-[10rem_1fr]">
        <nav aria-label="Secciones" className="flex gap-1 self-start md:sticky md:top-6 md:flex-col">
          {renderedSections.map((section) => {
            const active = activeSection === section.id;
            return (
              <a
                key={section.id}
                href={`#${section.id}`}
                aria-current={active ? "true" : undefined}
                onClick={() => setActiveSection(section.id)}
                className={
                  active
                    ? "rounded-md bg-accent px-3 py-2 text-sm font-medium text-foreground"
                    : "rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
                }
              >
                {section.label}
              </a>
            );
          })}
        </nav>

        <div className="grid min-w-0 gap-6">
          {renderedSections.map((section) => (
            <Card
              key={section.id}
              id={section.id}
              className={
                section.danger
                  ? `scroll-mt-6 border-destructive/40${dangerTint ? " bg-destructive/10" : ""}`
                  : "scroll-mt-6"
              }
            >
              <CardHeader>
                <CardTitle className={section.danger ? "text-destructive" : undefined}>
                  {section.label}
                </CardTitle>
                {section.description ? (
                  <CardDescription>{section.description}</CardDescription>
                ) : null}
              </CardHeader>
              <CardContent>{section.content}</CardContent>
            </Card>
          ))}
        </div>
      </div>

      {isDirty && (
        <div className="sticky bottom-0 z-(--z-sticky) -mx-6 mt-2 flex items-center justify-end gap-2 border-t bg-background/80 px-6 py-3 backdrop-blur-sm">
          <span className="mr-auto text-sm text-muted-foreground">Cambios sin guardar</span>
          <Button variant="ghost" size="sm" onClick={() => setValues(savedValues)}>
            Descartar
          </Button>
          <Button size="sm" loading={saving} onClick={save}>
            Guardar cambios
          </Button>
        </div>
      )}
    </PageContainer>
  );
}
