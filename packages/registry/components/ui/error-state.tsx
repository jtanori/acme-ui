import * as React from "react";
import { TriangleAlert, RotateCcw } from "lucide-react";
import { Empty, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from "@/components/ui/empty";
import { Button } from "@/components/ui/button";

interface ErrorStateProps extends React.ComponentProps<typeof Empty> {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

function ErrorState({
  title = "Algo salió mal",
  description = "No pudimos cargar los datos. Inténtalo de nuevo.",
  onRetry,
  retryLabel = "Reintentar",
  ...props
}: ErrorStateProps) {
  return (
    <Empty role="alert" data-slot="error-state" {...props}>
      <EmptyMedia variant="icon" className="bg-destructive/10 text-destructive">
        <TriangleAlert />
      </EmptyMedia>
      <EmptyTitle>{title}</EmptyTitle>
      <EmptyDescription>{description}</EmptyDescription>
      {onRetry && (
        <EmptyContent>
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RotateCcw />
            {retryLabel}
          </Button>
        </EmptyContent>
      )}
    </Empty>
  );
}

export { ErrorState };
