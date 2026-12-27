"use client";

import * as React from "react";
import type { DateRange } from "react-day-picker";

import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function CalendarDemo() {
  const [date, setDate] = React.useState<Date | undefined>(new Date(2026, 11, 27));
  const [range, setRange] = React.useState<DateRange | undefined>(undefined);
  const [time, setTime] = React.useState("09:00");

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="grid content-start gap-2">
        <span className="text-sm font-medium">Date picker (Popover + Calendar)</span>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-56 justify-start font-normal">
              {date ? date.toLocaleDateString("es-MX", { dateStyle: "medium" }) : "Elegir fecha"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="single" selected={date} onSelect={setDate} defaultMonth={date} />
          </PopoverContent>
        </Popover>
        <p className="text-xs text-muted-foreground" data-calendar-value>
          {date ? date.toISOString().slice(0, 10) : "sin fecha"}
        </p>
      </div>

      <div className="grid content-start gap-2">
        <span className="text-sm font-medium">Rango</span>
        <Calendar mode="range" selected={range} onSelect={setRange} defaultMonth={date} />
        <p className="text-xs text-muted-foreground" data-calendar-range>
          {range?.from
            ? `${range.from.toISOString().slice(0, 10)}${range.to ? ` → ${range.to.toISOString().slice(0, 10)}` : ""}`
            : "sin rango"}
        </p>
      </div>

      <div className="grid gap-4 md:col-span-2 md:grid-cols-2">
        <FormField label="Hora (date-time por composición)">
          <Input type="time" value={time} onChange={(event) => setTime(event.target.value)} />
        </FormField>
        <div className="grid content-end gap-1">
          <span className="text-sm font-medium">Valor compuesto</span>
          <code className="rounded-md bg-muted px-2 py-1 text-xs">
            {date ? `${date.toISOString().slice(0, 10)}T${time}` : "—"}
          </code>
        </div>
      </div>
    </div>
  );
}
