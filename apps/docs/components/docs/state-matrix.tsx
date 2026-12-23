"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";

function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-border bg-card p-3">
      <span className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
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
            <Textarea placeholder="Escribe…" />
          ) : component === "select" ? (
            <select className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm">
              <option>Opción</option>
            </select>
          ) : (
            <Input placeholder="Escribe…" />
          )}
        </Cell>
        <Cell label="aria-invalid">
          {component === "textarea" ? (
            <Textarea aria-invalid="true" defaultValue="valor inválido" />
          ) : component === "select" ? (
            <select
              aria-invalid="true"
              className="h-9 w-full rounded-md border border-destructive bg-transparent px-3 text-sm"
            >
              <option>Opción</option>
            </select>
          ) : (
            <Input aria-invalid="true" defaultValue="invalido@" />
          )}
        </Cell>
        <Cell label="disabled">
          {component === "textarea" ? (
            <Textarea disabled placeholder="Deshabilitado" />
          ) : component === "select" ? (
            <select disabled className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm opacity-50">
              <option>Opción</option>
            </select>
          ) : (
            <Input disabled placeholder="Deshabilitado" />
          )}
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

  return null;
}
