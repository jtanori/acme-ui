"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { DataState } from "@/components/ui/data-state";
import { ErrorState } from "@/components/ui/error-state";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3">
      <span className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      {children}
    </div>
  );
}

export function StateMatrix({ component }: { component: string }) {
  if (component === "button") {
    return (
      <div className="my-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Cell label="default">
          <Button>Guardar</Button>
        </Cell>
        <Cell label="loading (aria-busy)">
          <Button loading>Guardando…</Button>
        </Cell>
        <Cell label="disabled">
          <Button disabled>Guardar</Button>
        </Cell>
        <Cell label="destructive">
          <Button variant="destructive">Eliminar</Button>
        </Cell>
      </div>
    );
  }

  if (component === "input" || component === "textarea" || component === "select") {
    return (
      <div className="my-4 grid gap-3 sm:grid-cols-3">
        <Cell label="default">
          {component === "textarea" ? (
            <Textarea aria-label="Campo de ejemplo" placeholder="Escribe…" />
          ) : component === "select" ? (
            <select
              aria-label="Campo de ejemplo"
              className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
            >
              <option>Opción</option>
            </select>
          ) : (
            <Input aria-label="Campo de ejemplo" placeholder="Escribe…" />
          )}
        </Cell>
        <Cell label="aria-invalid">
          {component === "textarea" ? (
            <Textarea aria-label="Campo inválido" aria-invalid="true" defaultValue="valor inválido" />
          ) : component === "select" ? (
            <select
              aria-label="Campo inválido"
              aria-invalid="true"
              className="h-9 w-full rounded-md border border-destructive bg-transparent px-3 text-sm"
            >
              <option>Opción</option>
            </select>
          ) : (
            <Input aria-label="Campo inválido" aria-invalid="true" defaultValue="invalido@" />
          )}
        </Cell>
        <Cell label="disabled">
          {component === "textarea" ? (
            <Textarea aria-label="Campo deshabilitado" disabled placeholder="Deshabilitado" />
          ) : component === "select" ? (
            <select
              aria-label="Campo deshabilitado"
              disabled
              className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm opacity-50"
            >
              <option>Opción</option>
            </select>
          ) : (
            <Input aria-label="Campo deshabilitado" disabled placeholder="Deshabilitado" />
          )}
        </Cell>
      </div>
    );
  }

  if (component === "input-group") {
    return (
      <div className="my-4 grid gap-3 sm:grid-cols-3">
        <Cell label="default">
          <InputGroup>
            <InputGroupInput placeholder="Escribe…" aria-label="Campo" />
          </InputGroup>
        </Cell>
        <Cell label="aria-invalid">
          <InputGroup>
            <InputGroupInput aria-invalid="true" defaultValue="invalido@" aria-label="Campo inválido" />
          </InputGroup>
        </Cell>
        <Cell label="disabled">
          <InputGroup>
            <InputGroupInput disabled placeholder="Deshabilitado" aria-label="Campo deshabilitado" />
          </InputGroup>
        </Cell>
      </div>
    );
  }

  if (component === "accordion") {
    return (
      <div className="my-4 grid gap-3 sm:grid-cols-2">
        <Cell label="open">
          <Accordion type="single" collapsible defaultValue="a" className="w-full">
            <AccordionItem value="a">
              <AccordionTrigger>Sección abierta</AccordionTrigger>
              <AccordionContent>El contenido se anuncia y el chevron rota 180°.</AccordionContent>
            </AccordionItem>
          </Accordion>
        </Cell>
        <Cell label="closed">
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="a">
              <AccordionTrigger>Sección cerrada</AccordionTrigger>
              <AccordionContent>Oculto para lectores de pantalla.</AccordionContent>
            </AccordionItem>
          </Accordion>
        </Cell>
        <Cell label="disabled">
          <Accordion type="single" collapsible disabled className="w-full">
            <AccordionItem value="a">
              <AccordionTrigger>Sección deshabilitada</AccordionTrigger>
              <AccordionContent>No se puede abrir.</AccordionContent>
            </AccordionItem>
          </Accordion>
        </Cell>
        <Cell label="multiple">
          <Accordion type="multiple" defaultValue={["a", "b"]} className="w-full">
            <AccordionItem value="a">
              <AccordionTrigger>Primera</AccordionTrigger>
              <AccordionContent>Varias secciones pueden estar abiertas.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="b">
              <AccordionTrigger>Segunda</AccordionTrigger>
              <AccordionContent>Sin cerrar la anterior.</AccordionContent>
            </AccordionItem>
          </Accordion>
        </Cell>
      </div>
    );
  }

  if (component === "collapsible") {
    return (
      <div className="my-4 grid gap-3 sm:grid-cols-2">
        <Cell label="open">
          <Collapsible defaultOpen>
            <CollapsibleTrigger className="text-sm font-medium underline underline-offset-4">
              Ocultar detalle
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-2 text-sm text-muted-foreground">
              El panel está en el árbol de accesibilidad.
            </CollapsibleContent>
          </Collapsible>
        </Cell>
        <Cell label="closed">
          <Collapsible>
            <CollapsibleTrigger className="text-sm font-medium underline underline-offset-4">
              Ver detalle
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-2 text-sm text-muted-foreground">
              Contenido oculto hasta abrir.
            </CollapsibleContent>
          </Collapsible>
        </Cell>
        <Cell label="disabled">
          <Collapsible disabled>
            <CollapsibleTrigger className="text-sm font-medium opacity-50">Deshabilitado</CollapsibleTrigger>
            <CollapsibleContent className="pt-2 text-sm">No se expande.</CollapsibleContent>
          </Collapsible>
        </Cell>
      </div>
    );
  }

  if (component === "radio-group") {
    return (
      <div className="my-4 grid gap-3 sm:grid-cols-2">
        <Cell label="checked">
          <RadioGroup defaultValue="a" aria-label="Plan seleccionado">
            <div className="flex items-center gap-2">
              <RadioGroupItem id="estado-radio-a" value="a" />
              <Label htmlFor="estado-radio-a">Seleccionado</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem id="estado-radio-b" value="b" />
              <Label htmlFor="estado-radio-b">Sin seleccionar</Label>
            </div>
          </RadioGroup>
        </Cell>
        <Cell label="disabled">
          <RadioGroup defaultValue="a" disabled aria-label="Plan deshabilitado">
            <div className="flex items-center gap-2">
              <RadioGroupItem id="estado-radio-c" value="a" />
              <Label htmlFor="estado-radio-c">Deshabilitado</Label>
            </div>
          </RadioGroup>
        </Cell>
        <Cell label="aria-invalid">
          <RadioGroup defaultValue="a" aria-invalid="true" aria-label="Plan inválido">
            <div className="flex items-center gap-2">
              <RadioGroupItem id="estado-radio-d" value="a" aria-invalid="true" />
              <Label htmlFor="estado-radio-d">Con error</Label>
            </div>
          </RadioGroup>
        </Cell>
      </div>
    );
  }

  if (component === "checkbox") {
    return (
      <div className="my-4 grid gap-3 sm:grid-cols-3">
        <Cell label="unchecked">
          <Checkbox aria-label="sin marcar" />
        </Cell>
        <Cell label="checked">
          <Checkbox aria-label="marcado" defaultChecked />
        </Cell>
        <Cell label="indeterminate">
          <Checkbox aria-label="indeterminado" checked="indeterminate" />
        </Cell>
      </div>
    );
  }

  if (component === "switch") {
    return (
      <div className="my-4 grid gap-3 sm:grid-cols-3">
        <Cell label="unchecked">
          <Switch aria-label="apagado" />
        </Cell>
        <Cell label="checked">
          <Switch aria-label="encendido" defaultChecked />
        </Cell>
        <Cell label="disabled">
          <Switch aria-label="deshabilitado" disabled />
        </Cell>
      </div>
    );
  }

  if (component === "form-field") {
    return (
      <div className="my-4 grid gap-3 sm:grid-cols-3">
        <Cell label="default">
          <FormField label="Correo electrónico">
            <Input type="email" placeholder="tu@empresa.com" />
          </FormField>
        </Cell>
        <Cell label="hint">
          <FormField label="Correo electrónico" hint="Usaremos este correo para avisos.">
            <Input type="email" placeholder="tu@empresa.com" />
          </FormField>
        </Cell>
        <Cell label="error">
          <FormField label="Correo electrónico" error="Introduce un correo válido.">
            <Input type="email" aria-invalid="true" defaultValue="invalido@" />
          </FormField>
        </Cell>
      </div>
    );
  }

  if (component === "error-state") {
    return (
      <div className="my-4 grid gap-3 sm:grid-cols-2">
        <Cell label="default">
          <ErrorState title="Sin conexión" onRetry={() => undefined} />
        </Cell>
        <Cell label="retrying">
          <ErrorState title="Sin conexión" onRetry={() => undefined} retrying />
        </Cell>
      </div>
    );
  }

  if (component === "data-state") {
    return (
      <div className="my-4 grid gap-3 sm:grid-cols-2">
        <Cell label="pending">
          <DataState status="pending" data={null} loading={<Skeleton className="h-20 w-full" />}>
            {() => null}
          </DataState>
        </Cell>
        <Cell label="error">
          <DataState status="error" data={null} onRetry={() => undefined}>
            {() => null}
          </DataState>
        </Cell>
        <Cell label="empty">
          <DataState status="success" data={[]}>
            {() => null}
          </DataState>
        </Cell>
        <Cell label="success">
          <DataState<string[]> status="success" data={["Factura #0042", "Factura #0041"]}>
            {(rows) => (
              <ul className="grid gap-1 text-sm">
                {rows.map((row) => (
                  <li key={row} className="rounded-md border border-border px-2 py-1">
                    {row}
                  </li>
                ))}
              </ul>
            )}
          </DataState>
        </Cell>
      </div>
    );
  }

  return null;
}
