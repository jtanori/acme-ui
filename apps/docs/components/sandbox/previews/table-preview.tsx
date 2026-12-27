"use client";

import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;
const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

export function TablePreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => {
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
  })(props, update);
}
