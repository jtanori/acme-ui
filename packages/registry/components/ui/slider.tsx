import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

export interface SliderProps extends React.ComponentProps<typeof SliderPrimitive.Root> {
  /** Etiqueta accesible de cada thumb; por defecto se usa `aria-label` (un thumb) o `Valor {n}`. */
  thumbLabels?: string[];
}

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  SliderProps
>(({ className, value, defaultValue, thumbLabels, "aria-label": ariaLabel, "aria-describedby": ariaDescribedBy, ...props }, ref) => {
  // One thumb per value: Radix needs the count up front, and a single thumb is
  // the common case.
  const thumbCount = (value ?? defaultValue ?? [0]).length;

  return (
    <SliderPrimitive.Root
      ref={ref}
      value={value}
      defaultValue={defaultValue}
      data-slot="slider"
      className={cn(
        "relative flex w-full touch-none select-none items-center",
        // Radix emite `data-disabled` (sin valor), no `data-disabled="true"`:
        // el selector debe mirar la presencia del atributo.
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-muted"
      >
        <SliderPrimitive.Range data-slot="slider-range" className="absolute h-full bg-primary" />
      </SliderPrimitive.Track>
      {Array.from({ length: thumbCount }).map((_, index) => (
        <SliderPrimitive.Thumb
          key={index}
          data-slot="slider-thumb"
          aria-label={
            thumbLabels?.[index] ?? (thumbCount === 1 ? ariaLabel : undefined) ?? `Valor ${index + 1}`
          }
          // El foco vive en el thumb, así que la descripción también: en el root
          // no la anunciaría ningún lector.
          aria-describedby={ariaDescribedBy}
          className={cn(
            "block size-4 rounded-full border-2 border-primary bg-background shadow-sm transition-colors",
            "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            "disabled:pointer-events-none"
          )}
        />
      ))}
    </SliderPrimitive.Root>
  );
});
Slider.displayName = "Slider";

export { Slider };
