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

export type SettingsValues = {
  name: string;
  description: string;
};

type SettingsBlockProps = {
  initialValues: SettingsValues;
  onSave: (values: SettingsValues) => void | Promise<void>;
  onDelete?: () => void;
};

export function SettingsBlock({
  initialValues,
  onSave,
  onDelete,
}: SettingsBlockProps) {
  const [values, setValues] = React.useState(initialValues);
  const [savedValues, setSavedValues] = React.useState(initialValues);
  const [saving, setSaving] = React.useState(false);

  const isDirty =
    values.name !== savedValues.name ||
    values.description !== savedValues.description;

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
          <a href="#general" className="rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground">
            General
          </a>
          {onDelete && (
            <a href="#danger" className="rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground">
              Zona de peligro
            </a>
          )}
        </nav>

        <div className="grid min-w-0 gap-6">
          <Card id="general">
            <CardHeader>
              <CardTitle>General</CardTitle>
              <CardDescription>Nombre y descripción del workspace.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <FormField label="Nombre" required>
                <Input
                  required
                  value={values.name}
                  onChange={(event) =>
                    setValues({ ...values, name: event.target.value })
                  }
                />
              </FormField>

              <FormField label="Descripción">
                <Textarea
                  value={values.description}
                  onChange={(event) =>
                    setValues({ ...values, description: event.target.value })
                  }
                />
              </FormField>
            </CardContent>
          </Card>

          {onDelete && (
            <Card id="danger" className="border-destructive/40">
              <CardHeader>
                <CardTitle className="text-destructive">Zona de peligro</CardTitle>
                <CardDescription>Eliminar el workspace es irreversible.</CardDescription>
              </CardHeader>
              <CardContent>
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
              </CardContent>
            </Card>
          )}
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
