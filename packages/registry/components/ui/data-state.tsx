import * as React from "react";
import { Inbox } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Empty, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty";
import { ErrorState } from "@/components/ui/error-state";

type DataStatus = "pending" | "error" | "success";

interface DataStateProps<T> {
  status: DataStatus;
  data?: T;
  isEmpty?: (data: T) => boolean;
  onRetry?: () => void;
  loading?: React.ReactNode;
  error?: React.ReactNode;
  empty?: React.ReactNode;
  children: (data: T) => React.ReactNode;
}

function DefaultEmpty() {
  return (
    <Empty>
      <EmptyMedia variant="icon"><Inbox /></EmptyMedia>
      <EmptyTitle>Sin resultados</EmptyTitle>
      <EmptyDescription>No hay datos para mostrar todavía.</EmptyDescription>
    </Empty>
  );
}

function DataState<T>({
  status,
  data,
  isEmpty,
  onRetry,
  loading,
  error,
  empty,
  children,
}: DataStateProps<T>) {
  if (status === "pending") {
    return (
      <div data-slot="data-state" data-status="pending">
        {loading ?? <Skeleton className="h-32 w-full" />}
      </div>
    );
  }
  if (status === "error") {
    return (
      <div data-slot="data-state" data-status="error">
        {error ?? <ErrorState onRetry={onRetry} />}
      </div>
    );
  }
  const emptyByDefault = Array.isArray(data) && data.length === 0;
  if (data == null || emptyByDefault || isEmpty?.(data)) {
    return (
      <div data-slot="data-state" data-status="empty">
        {empty ?? <DefaultEmpty />}
      </div>
    );
  }
  return (
    <div data-slot="data-state" data-status="success">
      {children(data)}
    </div>
  );
}

export { DataState };
