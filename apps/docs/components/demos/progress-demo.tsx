"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export function ProgressDemo() {
  const [value, setValue] = React.useState(40);

  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="grid gap-2">
        <div className="flex items-center justify-between text-sm">
          <span>Subida de archivos</span>
          <span className="tabular-nums text-muted-foreground">{value}%</span>
        </div>
        <Progress value={value} aria-label={`Subida de archivos: ${value}%`} />
      </div>
      <Progress value={100} aria-label="Completado" indicatorClassName="bg-success" />
      <Progress aria-label="Sincronizando" />
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={() => setValue((current) => Math.min(100, current + 20))}>
          Avanzar 20%
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setValue(0)}>
          Reiniciar
        </Button>
      </div>
    </div>
  );
}
