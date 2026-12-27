"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;
const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

export function DialogPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => {
    const open = asBoolean(props, "open");
    return (
      <Dialog open={open} onOpenChange={(next) => update("open", next)}>
        <DialogTrigger asChild>
          <Button>Abrir dialog</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{asString(props, "title", "Editar perfil")}</DialogTitle>
            <DialogDescription>
              Actualiza tu información personal. Los cambios se guardan al confirmar.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="sandbox-dialog-name">Nombre</Label>
            <Input id="sandbox-dialog-name" defaultValue="Ada Lovelace" />
          </div>
          {asBoolean(props, "footer") ? (
            <DialogFooter>
              <Button variant="outline" onClick={() => update("open", false)}>
                Cancelar
              </Button>
              <Button onClick={() => update("open", false)}>Guardar</Button>
            </DialogFooter>
          ) : null}
        </DialogContent>
      </Dialog>
    );
  })(props, update);
}
