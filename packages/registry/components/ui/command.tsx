import * as React from "react";
import { Command as CommandPrimitive, useCommandState } from "cmdk";
import { Check, Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export type CommandMessages = {
  suggestionsLabel: string;
  dialogTitle: string;
  dialogDescription: string;
};

export const defaultCommandMessages: CommandMessages = {
  suggestionsLabel: "Sugerencias",
  dialogTitle: "Paleta de comandos",
  dialogDescription: "Busca un comando y ejecútalo con Enter.",
};

const CommandMessagesContext = React.createContext<CommandMessages>(defaultCommandMessages);

function resolveCommandMessages(
  messages?: Partial<CommandMessages>,
  context: CommandMessages = defaultCommandMessages
): CommandMessages {
  return { ...context, ...messages };
}

const Command = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive>,
  React.ComponentProps<typeof CommandPrimitive> & { messages?: Partial<CommandMessages> }
>(({ className, label, messages, ...props }, ref) => {
  const t = resolveCommandMessages(messages);
  return (
    <CommandMessagesContext.Provider value={t}>
      <CommandPrimitive
        ref={ref}
        label={label ?? t.suggestionsLabel}
        data-slot="command"
        className={cn(
          "flex size-full flex-col overflow-hidden rounded-lg bg-popover text-popover-foreground",
          className
        )}
        {...props}
      />
    </CommandMessagesContext.Provider>
  );
});
Command.displayName = "Command";

function CommandDialog({
  title,
  description,
  children,
  messages,
  ...props
}: React.ComponentProps<typeof Dialog> & {
  title?: string;
  description?: string;
  messages?: Partial<CommandMessages>;
}) {
  const t = resolveCommandMessages(messages);
  return (
    <Dialog {...props}>
      <DialogContent className="overflow-hidden p-0" showCloseButton={false}>
        {/* Title/Description are required by Radix Dialog: without them the
            dialog has no accessible name and axe flags `aria-dialog-name`. */}
        <DialogTitle className="sr-only">{title ?? t.dialogTitle}</DialogTitle>
        <DialogDescription className="sr-only">
          {description ?? t.dialogDescription}
        </DialogDescription>
        <Command
          messages={messages}
          className="[&_[data-slot=command-input-wrapper]]:h-11 [&_[data-slot=command-input-wrapper]]:border-b [&_[data-slot=command-input-wrapper]]:border-border"
        >
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  );
}

function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div data-slot="command-input-wrapper" className="flex items-center gap-2 px-3">
      <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          "flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none",
          "placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      />
    </div>
  );
}

const CommandList = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.List>,
  React.ComponentProps<typeof CommandPrimitive.List> & { messages?: Partial<CommandMessages> }
>(({ className, label, messages, ...props }, ref) => {
  const context = React.useContext(CommandMessagesContext);
  const t = resolveCommandMessages(messages, context);
  return (
    <CommandPrimitive.List
      ref={ref}
      label={label ?? t.suggestionsLabel}
      data-slot="command-list"
      className={cn("max-h-72 scroll-py-2 overflow-y-auto overflow-x-hidden p-1", className)}
      {...props}
    />
  );
});
CommandList.displayName = "CommandList";

const CommandEmpty = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => {
    // cmdk hard-codes `role="presentation"` on its Empty (after spreading props),
    // which leaves the listbox with zero owned children when nothing matches: axe
    // reports `aria-required-children` on a listbox that lists nothing. Reading the
    // filtered count ourselves lets the message be valid listbox content — a
    // disabled option, announced by a screen reader and skipped by arrow keys.
    const isEmpty = useCommandState((state) => state.filtered.count === 0);
    // During SSR (and the first client render) no item is registered, so the
    // count is 0 before hydration: rendering here would flash "no results" on a
    // populated list and desync the markup.
    const [mounted, setMounted] = React.useState(false);
    React.useEffect(() => setMounted(true), []);

    if (!mounted || !isEmpty) return null;

    return (
      <div
        ref={ref}
        role="option"
        aria-disabled="true"
        aria-selected="false"
        data-slot="command-empty"
        className={cn("py-6 text-center text-sm text-muted-foreground", className)}
        {...props}
      />
    );
  }
);
CommandEmpty.displayName = "CommandEmpty";

const CommandGroup = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Group>,
  React.ComponentProps<typeof CommandPrimitive.Group>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Group
    ref={ref}
    data-slot="command-group"
    className={cn(
      "overflow-hidden p-1 text-foreground",
      "[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5",
      "[&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium",
      "[&_[cmdk-group-heading]]:text-muted-foreground",
      className
    )}
    {...props}
  />
));
CommandGroup.displayName = "CommandGroup";

/**
 * Decorative divider. cmdk renders `role="separator"`, which is not a valid child
 * of `role="listbox"` (axe `aria-required-children`); the structure between groups
 * is already carried by `role="group"`, so the line is presentational. cmdk's
 * behaviour of disappearing while searching is kept.
 */
const CommandSeparator = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div"> & { alwaysRender?: boolean }
>(({ className, alwaysRender = false, ...props }, ref) => {
  const searching = useCommandState((state) => Boolean(state.search));

  if (!alwaysRender && searching) return null;

  return (
    <div
      ref={ref}
      role="presentation"
      aria-hidden="true"
      data-slot="command-separator"
      className={cn("-mx-1 h-px bg-border", className)}
      {...props}
    />
  );
});
CommandSeparator.displayName = "CommandSeparator";

const CommandItem = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Item>,
  React.ComponentProps<typeof CommandPrimitive.Item>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Item
    ref={ref}
    data-slot="command-item"
    className={cn(
      "group relative flex cursor-default select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none",
      "data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground",
      "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50",
      className
    )}
    {...props}
  />
));
CommandItem.displayName = "CommandItem";

function CommandShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn("ml-auto text-xs tracking-widest text-muted-foreground", className)}
      {...props}
    />
  );
}

function CommandSelectedIcon() {
  return (
    <Check
      aria-hidden="true"
      className="size-4 shrink-0 opacity-0 group-data-[selected=true]:opacity-100"
    />
  );
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandSeparator,
  CommandItem,
  CommandShortcut,
  CommandSelectedIcon,
};
