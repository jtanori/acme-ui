"use client";

import * as React from "react";
import { Slider } from "@/components/ui/slider";

export function SliderDemo() {
  const [volume, setVolume] = React.useState([60]);
  const [price, setPrice] = React.useState([120, 480]);

  return (
    <div className="grid w-full max-w-sm gap-6">
      <div className="grid gap-2">
        <div className="flex items-center justify-between text-sm">
          <span>Volumen</span>
          <span className="tabular-nums text-muted-foreground">{volume[0]}%</span>
        </div>
        <Slider value={volume} onValueChange={setVolume} aria-label="Volumen" step={5} />
      </div>
      <div className="grid gap-2">
        <div className="flex items-center justify-between text-sm">
          <span>Rango de precio</span>
          <span className="tabular-nums text-muted-foreground">
            {price[0]}–{price[1]} €
          </span>
        </div>
        <Slider
          value={price}
          onValueChange={setPrice}
          min={0}
          max={600}
          step={20}
          thumbLabels={["Precio mínimo", "Precio máximo"]}
        />
      </div>
      <Slider defaultValue={[40]} disabled aria-label="Deshabilitado" />
    </div>
  );
}
