"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

/**
 * Calendario accesible basado en react-day-picker, estilizado con tokens
 * semánticos ACME. Soporta selección simple, rango y fecha/hora por composición
 * con Popover/Input; no incluye timezone ni disponibilidad de negocio.
 */
function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  components,
  labels,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      data-slot="calendar"
      className={cn("p-3", className)}
      labels={{
        labelDayButton: (date, modifiers, _options, dateLib) => {
          const dayNumber = dateLib?.format(date, "d") ?? String(date.getDate());
          const fullDate = dateLib?.format(date, "PPPP") ?? date.toLocaleDateString();
          const state = [
            modifiers.today ? "today" : null,
            modifiers.selected ? "selected" : null,
          ].filter(Boolean);
          return [dayNumber, fullDate, ...state].join(", ");
        },
        ...labels,
      }}
      classNames={{
        months: "flex flex-col gap-4 sm:flex-row",
        month: "grid gap-4",
        month_caption: "flex h-8 items-center justify-center",
        caption_label: "text-sm font-medium",
        nav: "flex items-center gap-1",
        button_previous: cn(
          buttonVariants({ variant: "outline", size: "icon" }),
          "size-7 bg-transparent p-0 opacity-70 hover:opacity-100"
        ),
        button_next: cn(
          buttonVariants({ variant: "outline", size: "icon" }),
          "size-7 bg-transparent p-0 opacity-70 hover:opacity-100"
        ),
        month_grid: "w-full border-collapse",
        weekdays: "flex",
        weekday: "w-8 text-center text-xs font-normal text-muted-foreground",
        week: "mt-2 flex w-full",
        day: "relative size-8 p-0 text-center text-sm focus-within:relative focus-within:z-20",
        day_button: cn(
          buttonVariants({ variant: "ghost" }),
          "size-8 p-0 font-normal aria-selected:opacity-100"
        ),
        range_start: "rounded-l-md bg-primary text-primary-foreground",
        range_end: "rounded-r-md bg-primary text-primary-foreground",
        range_middle: "bg-accent text-accent-foreground",
        selected:
          "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
        today: "bg-accent text-accent-foreground",
        outside: "text-muted-foreground",
        disabled: "text-muted-foreground opacity-50",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === "left" ? (
            <ChevronLeft aria-hidden="true" className="size-4" />
          ) : (
            <ChevronRight aria-hidden="true" className="size-4" />
          ),
        ...components,
      }}
      {...props}
    />
  );
}

export { Calendar };
