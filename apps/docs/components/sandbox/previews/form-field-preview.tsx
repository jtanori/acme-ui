"use client";

import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;
const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

export function FormFieldPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => {
    const hint = asString(props, "hint", "");
    const error = asString(props, "error", "");
    return (
      <div className="w-full max-w-sm">
        <FormField
          label={asString(props, "label", "Correo electrónico")}
          hint={hint || undefined}
          error={error || undefined}
          required={asBoolean(props, "required")}
        >
          <Input placeholder="tu@correo.com" aria-invalid={error ? true : undefined} />
        </FormField>
      </div>
    );
  })(props, update);
}
