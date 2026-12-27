"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { SandboxProps } from "../types";
import { asBoolean, asString } from "./shared";

export function AccordionPreview(props: SandboxProps) {
  const type = asString(props, "type", "single") === "multiple" ? "multiple" : "single";
  const items = (
    <>
      <AccordionItem value="item-1">
        <AccordionTrigger>¿Incluye tokens semánticos?</AccordionTrigger>
        <AccordionContent>
          Sí: la paleta OKLCH se expone en capas y los componentes solo usan tokens semánticos.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>¿Puedo abrir varios a la vez?</AccordionTrigger>
        <AccordionContent>
          Con type="multiple" cada ítem se controla de forma independiente.
        </AccordionContent>
      </AccordionItem>
    </>
  );

  if (type === "multiple") {
    return (
      <Accordion type="multiple" defaultValue={["item-1"]} className="w-full max-w-md">
        {items}
      </Accordion>
    );
  }

  return (
    <Accordion
      type="single"
      collapsible={asBoolean(props, "collapsible")}
      defaultValue="item-1"
      className="w-full max-w-md"
    >
      {items}
    </Accordion>
  );
}
