"use client";

import * as React from "react";
import { DataState } from "@/components/ui/data-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MousePointerClick } from "lucide-react";

export type MasterDetailItem = {
  id: string;
  title: string;
  meta?: string;
};

export type MasterDetailBlockProps<T extends MasterDetailItem> = {
  items?: T[];
  status?: "pending" | "error" | "success";
  selectedId?: string;
  onSelect: (item: T) => void;
  onRetry?: () => void;
  renderDetail: (item: T) => React.ReactNode;
};

export function MasterDetailBlock<T extends MasterDetailItem>({
  items,
  status = "success",
  selectedId,
  onSelect,
  onRetry,
  renderDetail,
}: MasterDetailBlockProps<T>) {
  const [query, setQuery] = React.useState("");
  const selected = items?.find((item) => item.id === selectedId);

  const filtered = React.useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return items?.filter((item) =>
      `${item.title} ${item.meta ?? ""}`.toLowerCase().includes(normalizedQuery)
    );
  }, [items, query]);

  return (
    <div className="grid min-h-0 flex-1 md:grid-cols-[20rem_1fr]">
      <aside className="flex max-h-[40svh] min-h-0 flex-col border-r md:max-h-none">
        <div className="border-b p-3">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar…"
            aria-label="Buscar elementos"
          />
        </div>

        <div className="min-h-0 flex-1 overflow-auto p-2">
          <DataState
            status={status}
            data={filtered}
            onRetry={onRetry}
            loading={
              <div className="grid gap-2">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            }
            empty={
              query ? (
                <Empty className="border-0">
                  <EmptyTitle>Sin resultados</EmptyTitle>
                  <EmptyDescription>No hay elementos para «{query}».</EmptyDescription>
                  <EmptyContent>
                    <Button variant="outline" size="sm" onClick={() => setQuery("")}>
                      Limpiar búsqueda
                    </Button>
                  </EmptyContent>
                </Empty>
              ) : undefined
            }
          >
            {(list) => (
              <div className="grid gap-1">
                {list.map((item) => {
                  const isSelected = item.id === selectedId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => onSelect(item)}
                      className={`flex w-full flex-col gap-0.5 rounded-md p-3 text-left text-sm transition-colors hover:bg-accent ${
                        isSelected ? "bg-accent font-medium" : ""
                      }`}
                    >
                      <span>{item.title}</span>
                      {item.meta && (
                        <span className="text-xs text-muted-foreground">{item.meta}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </DataState>
        </div>
      </aside>

      <section className="min-w-0 overflow-auto p-6">
        {selected ? (
          renderDetail(selected)
        ) : (
          <div className="grid h-full place-items-center">
            <Empty className="max-w-md border-0">
              <EmptyMedia><MousePointerClick className="size-10" /></EmptyMedia>
              <EmptyTitle>Selecciona un elemento</EmptyTitle>
              <EmptyDescription>
                Elige un elemento de la lista para ver su detalle.
              </EmptyDescription>
            </Empty>
          </div>
        )}
      </section>
    </div>
  );
}

function EmptyMedia({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={["flex shrink-0 items-center justify-center size-10 rounded-lg bg-muted text-muted-foreground [&_svg]:size-5", className].filter(Boolean).join(" ")}>{children}</div>;
}
