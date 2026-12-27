"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function AlertDemo() {
  return (
    <div className="grid w-full gap-3">
      <Alert>
        <AlertTitle>Cambios sin guardar</AlertTitle>
        <AlertDescription>Salir de la página descarta la edición del borrador.</AlertDescription>
      </Alert>
      <Alert variant="info">
        <AlertTitle>Nueva versión del registro</AlertTitle>
        <AlertDescription>El CLI detecta 3 componentes actualizados.</AlertDescription>
      </Alert>
      <Alert variant="success">
        <AlertTitle>Factura emitida</AlertTitle>
        <AlertDescription>La factura #0042 ya está disponible para descargar.</AlertDescription>
      </Alert>
      <Alert variant="warning">
        <AlertTitle>Cuota cerca del límite</AlertTitle>
        <AlertDescription>Has usado el 92 % del almacenamiento del plan.</AlertDescription>
      </Alert>
      <Alert variant="destructive">
        <AlertTitle>No se pudo guardar</AlertTitle>
        <AlertDescription>Revisa la conexión y vuelve a intentarlo.</AlertDescription>
      </Alert>
    </div>
  );
}
