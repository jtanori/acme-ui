"use client";

import * as React from "react";
import type { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import type { SandboxProps } from "../types";
import { asBoolean, asString } from "./shared";

const DEFAULT_MONTH = new Date(2026, 11, 27);
const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

export function CalendarPreview(props: SandboxProps) {
  const mode = asString(props, "mode", "single") === "range" ? "range" : "single";
  const showOutsideDays = asBoolean(props, "showOutsideDays");
  const weekends = asBoolean(props, "weekends");
  const disabled = weekends ? isWeekend : undefined;
  const [date, setDate] = React.useState<Date | undefined>(DEFAULT_MONTH);
  const [range, setRange] = React.useState<DateRange | undefined>(undefined);

  if (mode === "range") {
    return (
      <div className="grid gap-2">
        <Calendar
          mode="range"
          selected={range}
          onSelect={setRange}
          defaultMonth={DEFAULT_MONTH}
          showOutsideDays={showOutsideDays}
          disabled={disabled}
        />
        <p className="text-xs text-muted-foreground">
          {range?.from ? range.from.toISOString().slice(0, 10) : "sin rango"}
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-2">
      <Calendar
        mode="single"
        selected={date}
        onSelect={setDate}
        defaultMonth={DEFAULT_MONTH}
        showOutsideDays={showOutsideDays}
        disabled={disabled}
      />
      <p className="text-xs text-muted-foreground">
        {date ? date.toISOString().slice(0, 10) : "sin fecha"}
      </p>
    </div>
  );
}
