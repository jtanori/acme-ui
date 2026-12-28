import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { ChevronRight, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

export type BreadcrumbMessages = {
  label: string;
  showHiddenPath: string;
  more: string;
};

export const defaultBreadcrumbMessages: BreadcrumbMessages = {
  label: "breadcrumb",
  showHiddenPath: "Mostrar ruta oculta",
  more: "Más",
};

const BreadcrumbMessagesContext = React.createContext<BreadcrumbMessages>(defaultBreadcrumbMessages);

function resolveBreadcrumbMessages(
  messages?: Partial<BreadcrumbMessages>,
  context: BreadcrumbMessages = defaultBreadcrumbMessages
): BreadcrumbMessages {
  return { ...context, ...messages };
}

function Breadcrumb({
  messages,
  "aria-label": ariaLabel,
  ...props
}: React.ComponentProps<"nav"> & { messages?: Partial<BreadcrumbMessages> }) {
  const t = resolveBreadcrumbMessages(messages);
  return (
    <BreadcrumbMessagesContext.Provider value={t}>
      <nav aria-label={ariaLabel ?? t.label} data-slot="breadcrumb" {...props} />
    </BreadcrumbMessagesContext.Provider>
  );
}
function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return <ol data-slot="breadcrumb-list" className={cn("flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground", className)} {...props} />;
}
function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="breadcrumb-item" className={cn("inline-flex items-center gap-1.5", className)} {...props} />;
}
function BreadcrumbLink({ asChild, className, ...props }: React.ComponentProps<"a"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "a";
  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn(
        "-mx-1.5 rounded-md px-1.5 py-0.5 transition-colors hover:bg-accent hover:text-accent-foreground",
        className
      )}
      {...props}
    />
  );
}
function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return <span role="link" aria-disabled="true" aria-current="page" data-slot="breadcrumb-page" className={cn("font-medium text-foreground", className)} {...props} />;
}
function BreadcrumbSeparator({ children, className, ...props }: React.ComponentProps<"li">) {
  return <li role="presentation" aria-hidden="true" data-slot="breadcrumb-separator" className={cn("[&_svg]:size-3.5", className)} {...props}>{children ?? <ChevronRight />}</li>;
}
const BreadcrumbEllipsis = React.forwardRef<
  HTMLSpanElement,
  React.ComponentProps<"span"> & { asChild?: boolean; messages?: Partial<BreadcrumbMessages> }
>(({ className, children, asChild = false, messages, "aria-label": ariaLabel, ...props }, ref) => {
  const context = React.useContext(BreadcrumbMessagesContext);
  const t = resolveBreadcrumbMessages(messages, context);
  if (asChild) {
    // Operable mode: the consumer supplies the single element (typically a
    // <button type="button">) and wraps this in a trigger's asChild.
    return (
      <Slot
        ref={ref}
        data-slot="breadcrumb-ellipsis"
        aria-label={ariaLabel ?? t.showHiddenPath}
        className={cn(
          "flex items-center rounded-md px-1 py-0.5 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4",
          className
        )}
        {...props}
      >
        {children}
      </Slot>
    );
  }
  // Decorative default (legacy contract preserved): a presentational span,
  // hidden from assistive tech, with the same ref/props surface as before.
  return (
    <span
      ref={ref}
      role="presentation"
      aria-hidden="true"
      data-slot="breadcrumb-ellipsis"
      className={cn("flex items-center [&_svg]:size-4", className)}
      {...props}
    >
      {children ?? <MoreHorizontal aria-hidden="true" />}
      <span className="sr-only">{t.more}</span>
    </span>
  );
});
BreadcrumbEllipsis.displayName = "BreadcrumbEllipsis";
export { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis };
