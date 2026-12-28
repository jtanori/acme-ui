import * as React from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type PaginationMessages = {
  label: string;
  previous: string;
  next: string;
  previousLabel: string;
  nextLabel: string;
  ellipsisLabel: string;
};

export const defaultPaginationMessages: PaginationMessages = {
  label: "Paginación",
  previous: "Anterior",
  next: "Siguiente",
  previousLabel: "Ir a la página anterior",
  nextLabel: "Ir a la página siguiente",
  ellipsisLabel: "Más páginas",
};

const PaginationMessagesContext = React.createContext<PaginationMessages>(defaultPaginationMessages);

function resolvePaginationMessages(
  messages?: Partial<PaginationMessages>,
  context: PaginationMessages = defaultPaginationMessages
): PaginationMessages {
  return { ...context, ...messages };
}

const Pagination = ({
  className,
  label,
  messages,
  ...props
}: React.ComponentProps<"nav"> & { label?: string; messages?: Partial<PaginationMessages> }) => {
  const t = resolvePaginationMessages(messages);
  return (
    <PaginationMessagesContext.Provider value={t}>
      <nav
        role="navigation"
        aria-label={label ?? t.label}
        data-slot="pagination"
        className={cn("mx-auto flex w-full justify-center", className)}
        {...props}
      />
    </PaginationMessagesContext.Provider>
  );
};
Pagination.displayName = "Pagination";

const PaginationContent = React.forwardRef<HTMLUListElement, React.ComponentProps<"ul">>(
  ({ className, ...props }, ref) => (
    <ul
      ref={ref}
      data-slot="pagination-content"
      className={cn("flex flex-row items-center gap-1", className)}
      {...props}
    />
  )
);
PaginationContent.displayName = "PaginationContent";

const PaginationItem = React.forwardRef<HTMLLIElement, React.ComponentProps<"li">>(
  ({ className, ...props }, ref) => (
    <li ref={ref} data-slot="pagination-item" className={cn("", className)} {...props} />
  )
);
PaginationItem.displayName = "PaginationItem";

type PaginationLinkProps = {
  isActive?: boolean;
  size?: "default" | "sm" | "lg" | "icon";
} & React.ComponentProps<"a">;

const PaginationLink = ({
  className,
  isActive,
  size = "icon",
  ...props
}: PaginationLinkProps) => (
  <a
    aria-current={isActive ? "page" : undefined}
    data-slot="pagination-link"
    data-active={isActive ? "true" : undefined}
    className={cn(
      buttonVariants({ variant: isActive ? "outline" : "ghost", size }),
      isActive && "border-input font-medium text-foreground",
      className
    )}
    {...props}
  />
);
PaginationLink.displayName = "PaginationLink";

const PaginationPrevious = ({
  className,
  messages,
  ...props
}: React.ComponentProps<typeof PaginationLink> & { messages?: Partial<PaginationMessages> }) => {
  const context = React.useContext(PaginationMessagesContext);
  const t = resolvePaginationMessages(messages, context);
  const { "aria-label": ariaLabel, ...linkProps } = props;
  return (
    <PaginationLink
      aria-label={ariaLabel ?? t.previousLabel}
      size="default"
      className={cn("gap-1 pl-2.5", className)}
      {...linkProps}
    >
      <ChevronLeft aria-hidden="true" className="size-4" />
      <span>{t.previous}</span>
    </PaginationLink>
  );
};
PaginationPrevious.displayName = "PaginationPrevious";

const PaginationNext = ({
  className,
  messages,
  ...props
}: React.ComponentProps<typeof PaginationLink> & { messages?: Partial<PaginationMessages> }) => {
  const context = React.useContext(PaginationMessagesContext);
  const t = resolvePaginationMessages(messages, context);
  const { "aria-label": ariaLabel, ...linkProps } = props;
  return (
    <PaginationLink
      aria-label={ariaLabel ?? t.nextLabel}
      size="default"
      className={cn("gap-1 pr-2.5", className)}
      {...linkProps}
    >
      <span>{t.next}</span>
      <ChevronRight aria-hidden="true" className="size-4" />
    </PaginationLink>
  );
};
PaginationNext.displayName = "PaginationNext";

const PaginationEllipsis = ({
  className,
  messages,
  ...props
}: React.ComponentProps<"span"> & { messages?: Partial<PaginationMessages> }) => {
  const context = React.useContext(PaginationMessagesContext);
  const t = resolvePaginationMessages(messages, context);
  return (
    <span
      aria-hidden="true"
      data-slot="pagination-ellipsis"
      className={cn("flex size-9 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontal className="size-4" />
      <span className="sr-only">{t.ellipsisLabel}</span>
    </span>
  );
};
PaginationEllipsis.displayName = "PaginationEllipsis";

export {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
};
