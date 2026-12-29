import * as React from "react";
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { toggleVariants } from "@/components/ui/toggle";

const ToggleGroupContext = React.createContext<{
  variant?: "segmented" | "outline";
  size?: "sm" | "default" | "lg" | "icon";
}>({});

const toggleGroupVariants = cva("inline-flex items-center gap-1", {
  variants: {
    variant: {
      // Track segmentado: los items son pastillas dentro de una superficie
      // atenuada. Es el mismo lenguaje que `TabsList variant="segmented"`.
      // `w-fit` evita que el track se estire cuando el grupo es hijo de una
      // rejilla (un segmented control no es una barra).
      segmented: "w-fit rounded-lg bg-muted p-1",
      // Items con borde, sueltos, sin track: para filtros y grupos que
      // conviven con otros controles.
      outline: "",
    },
  },
  defaultVariants: { variant: "segmented" },
});

type ToggleGroupVariant = NonNullable<VariantProps<typeof toggleGroupVariants>["variant"]>;

const ToggleGroup = React.forwardRef<
  React.ElementRef<typeof ToggleGroupPrimitive.Root>,
  React.ComponentProps<typeof ToggleGroupPrimitive.Root> & {
    variant?: ToggleGroupVariant;
    size?: "sm" | "default" | "lg" | "icon";
  }
>(({ className, variant = "segmented", size = "default", children, ...props }, ref) => (
  <ToggleGroupPrimitive.Root
    ref={ref}
    data-slot="toggle-group"
    data-variant={variant}
    data-size={size}
    className={cn(toggleGroupVariants({ variant }), className)}
    {...props}
  >
    <ToggleGroupContext.Provider value={{ variant, size }}>{children}</ToggleGroupContext.Provider>
  </ToggleGroupPrimitive.Root>
));
ToggleGroup.displayName = "ToggleGroup";

const ToggleGroupItem = React.forwardRef<
  React.ElementRef<typeof ToggleGroupPrimitive.Item>,
  React.ComponentProps<typeof ToggleGroupPrimitive.Item>
>(({ className, ...props }, ref) => {
  const context = React.useContext(ToggleGroupContext);

  return (
    <ToggleGroupPrimitive.Item
      ref={ref}
      data-slot="toggle-group-item"
      className={cn(
        toggleVariants({ variant: context.variant ?? "segmented", size: context.size }),
        className
      )}
      {...props}
    />
  );
});
ToggleGroupItem.displayName = "ToggleGroupItem";

export { ToggleGroup, ToggleGroupItem, toggleGroupVariants };
