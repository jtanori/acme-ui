"use client";

import * as React from "react";
import { Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

type Status = "pending" | "error" | "success";

/**
 * Docs-only state switcher (success / loading / error), de-emphasized in a
 * slim bar above the block chrome. Retained per §17.11 where the block
 * exposes `status`.
 */
function StatusControls({
  status,
  setStatus,
}: {
  status: Status;
  setStatus: (s: Status) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Estado del demo">
      {(
        [
          ["success", "success"],
          ["pending", "loading"],
          ["error", "error"],
        ] as const
      ).map(([value, label]) => (
        <Button
          key={value}
          size="sm"
          variant={status === value ? "default" : "ghost"}
          onClick={() => setStatus(value)}
          className="h-7 px-2 text-xs"
          aria-pressed={status === value}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}

/** Popover note for no-go / demo-only elements (§7.5 achievability rule). */
function DemoNote({ children }: { children: React.ReactNode }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 gap-2 px-2 text-xs text-muted-foreground"
        >
          <Info aria-hidden="true" className="size-4" />
          Nota de demo
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 text-sm leading-relaxed">
        {children}
      </PopoverContent>
    </Popover>
  );
}

/**
 * Demo controls bar. Render it as a child of the block's content column
 * (`ShellLayout` children), never stacked *above* the shell: the block's
 * sidebar is `fixed inset-y-0 h-svh`, so a bar outside the shell both
 * overflows the iframe by its own height and ends up painted behind the
 * sidebar (#105).
 */
function DemoBar({
  status,
  setStatus,
  note,
}: {
  status?: Status;
  setStatus?: (s: Status) => void;
  note?: React.ReactNode;
}) {
  return (
    <div
      data-slot="demo-bar"
      className="sticky top-0 z-(--z-sticky) flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-background/90 px-3 py-2 backdrop-blur-sm"
    >
      {status && setStatus ? (
        <StatusControls status={status} setStatus={setStatus} />
      ) : (
        <span className="text-xs text-muted-foreground">Demo · registry block</span>
      )}
      {note}
    </div>
  );
}

const searchIconNote = (
  <>
    <p className="font-medium">Icono de búsqueda (composición)</p>
    <p className="mt-1 text-muted-foreground">
      El icono leading del buscador es composición por wrapper. El adornment
      idiomático (`InputGroup`) llega con el follow-up #77; hasta entonces el
      block lo resuelve así, igual que en CRUD.
    </p>
  </>
);

export type { Status };
export { DemoBar, DemoNote, searchIconNote, StatusControls };
