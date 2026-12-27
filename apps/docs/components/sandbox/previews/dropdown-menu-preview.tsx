"use client";

import { MoreHorizontal, Settings, Trash2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;
const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

export function DropdownMenuPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => (
    <DropdownMenu open={asBoolean(props, "open")} onOpenChange={(next) => update("open", next)}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          <MoreHorizontal aria-hidden="true" className="size-4" />
          {asString(props, "trigger", "Acciones")}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Mi cuenta</DropdownMenuLabel>
        <DropdownMenuItem onSelect={() => update("open", false)}>
          <User aria-hidden="true" className="size-4" /> Perfil
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => update("open", false)}>
          <Settings aria-hidden="true" className="size-4" /> Ajustes
        </DropdownMenuItem>
        {asBoolean(props, "destructive") ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">
              <Trash2 aria-hidden="true" className="size-4" /> Eliminar
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  ))(props, update);
}
