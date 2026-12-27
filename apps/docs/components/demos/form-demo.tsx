"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  Field,
  FormControl,
  FormDescription,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

/**
 * Split into its own module on purpose: React Hook Form + zod + the resolver are
 * ~40 kB gzip that only the `form` documentation page needs. Kept in the shared
 * demo map, every page of the site paid for it (see scripts/audit-bundle.mjs and
 * issue #134 for the general fix).
 */
const contactSchema = z.object({
  nombre: z.string().min(2, "Escribe al menos 2 caracteres."),
  email: z
    .string()
    .min(1, "El correo es obligatorio.")
    .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, "Introduce un correo válido."),
});

export function FormDemo() {
  const form = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    defaultValues: { nombre: "", email: "" },
    mode: "onTouched",
  });
  const [sent, setSent] = React.useState(false);

  return (
    <Form {...form}>
      <form
        className="grid w-full max-w-sm gap-4"
        onSubmit={form.handleSubmit(() => {
          setSent(true);
          form.reset();
        })}
      >
        <Field
          control={form.control}
          name="nombre"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre</FormLabel>
              <FormControl>
                <Input placeholder="Ana Ruiz" {...field} />
              </FormControl>
              <FormDescription>Como quieres que te llamemos.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Field
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Correo electrónico</FormLabel>
              <FormControl>
                <Input placeholder="ana@empresa.com" {...field} />
              </FormControl>
              <FormDescription>Lo usamos solo para avisos de la cuenta.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="justify-self-start">
          Guardar
        </Button>
        {sent && (
          <p role="status" className="text-sm text-success">
            Datos guardados.
          </p>
        )}
      </form>
    </Form>
  );
}
