"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, Form, FormControl, FormDescription, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { SandboxProps } from "../types";
import { asBoolean, asString } from "./shared";

type Values = { name: string };

export function FormPreview(props: SandboxProps) {
  const label = asString(props, "label", "Nombre");
  const hint = asString(props, "hint", "Como quieres que te llamemos.");
  const required = asBoolean(props, "required");
  const [sent, setSent] = React.useState(false);
  const form = useForm<Values>({ defaultValues: { name: "" }, mode: "onTouched" });

  return (
    <Form {...form}>
      <form
        className="grid w-full max-w-xs gap-3"
        onSubmit={form.handleSubmit(() => {
          setSent(true);
          form.reset();
        })}
      >
        <Field
          control={form.control}
          name="name"
          rules={required ? { required: "Este campo es obligatorio." } : undefined}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{label}</FormLabel>
              <FormControl>
                <Input placeholder="Ana Ruiz" {...field} />
              </FormControl>
              {hint ? <FormDescription>{hint}</FormDescription> : null}
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" size="sm">
          Enviar
        </Button>
        {sent ? (
          <p role="status" className="text-xs text-muted-foreground">
            Formulario enviado.
          </p>
        ) : null}
      </form>
    </Form>
  );
}
