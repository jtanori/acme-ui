import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const kbdVariants = cva(
  "inline-flex h-5 min-w-5 select-none items-center justify-center gap-1 rounded-sm border px-1.5 font-mono text-xs font-medium [&_svg]:size-3 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "border-border bg-muted text-muted-foreground",
        inverted: "border-transparent bg-foreground/20 text-background",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

function Kbd({
  className,
  variant,
  ...props
}: React.ComponentProps<"kbd"> & VariantProps<typeof kbdVariants>) {
  return (
    <kbd
      data-slot="kbd"
      data-variant={variant ?? "default"}
      className={cn(kbdVariants({ variant }), className)}
      {...props}
    />
  );
}

function KbdGroup({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-2", className)}
      {...props}
    />
  );
}

export { Kbd, KbdGroup, kbdVariants };
