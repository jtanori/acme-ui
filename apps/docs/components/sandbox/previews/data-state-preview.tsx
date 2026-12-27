"use client";

import { DataState } from "@/components/ui/data-state";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;
const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

export function DataStatePreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => {
    const status = asString(props, "status", "success") as "pending" | "error" | "success";
    const rows = asBoolean(props, "empty") ? [] : ["Elemento 1", "Elemento 2", "Elemento 3"];
    return (
      <div className="w-full max-w-sm">
        <DataState
          status={status}
          data={rows}
          isEmpty={(data: string[]) => data.length === 0}
          onRetry={() => update("status", "pending")}
        >
          {(data: string[]) => (
            <ul className="grid gap-2 text-sm text-muted-foreground">
              {data.map((item) => (
                <li key={item} className="rounded-md border border-border px-3 py-2">
                  {item}
                </li>
              ))}
            </ul>
          )}
        </DataState>
      </div>
    );
  })(props, update);
}
