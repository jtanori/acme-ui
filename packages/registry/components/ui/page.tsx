import * as React from "react";
import { cn } from "@/lib/utils";

function PageContainer({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="page-container" className={cn("mx-auto flex w-full max-w-6xl flex-col gap-6 p-6", className)} {...props} />
  );
}

function PageHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="page-header" className={cn("flex flex-wrap items-start justify-between gap-4", className)} {...props} />
  );
}

function PageTitle({ className, ...props }: React.ComponentProps<"h1">) {
  return <h1 data-slot="page-title" className={cn("text-2xl font-semibold tracking-tight", className)} {...props} />;
}

function PageDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="page-description" className={cn("mt-1 text-sm text-muted-foreground", className)} {...props} />;
}

function PageActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="page-actions" className={cn("flex items-center gap-2", className)} {...props} />;
}

export { PageContainer, PageHeader, PageTitle, PageDescription, PageActions };
