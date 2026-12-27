"use client";

import { Eye, EyeOff, Search } from "lucide-react";
import { FormField } from "@/components/ui/form-field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;
const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

export function InputGroupPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => {
    const revealed = asBoolean(props, "revealed");
    return (
      <div className="grid w-full max-w-sm gap-4">
        <InputGroup>
          {asBoolean(props, "leading") ? (
            <InputGroupAddon>
              <Search aria-hidden="true" />
            </InputGroupAddon>
          ) : null}
          <InputGroupInput
            type="search"
            placeholder={asString(props, "placeholder", "Buscar componentes…")}
            aria-label="Buscar componentes"
          />
          {asBoolean(props, "kbd") ? (
            <InputGroupAddon align="end">
              <Kbd>⌘K</Kbd>
            </InputGroupAddon>
          ) : null}
        </InputGroup>

        {asBoolean(props, "password") ? (
          <FormField label="Contraseña" hint="Mínimo 8 caracteres.">
            <InputGroup>
              <InputGroupInput
                type={revealed ? "text" : "password"}
                defaultValue="acme-ui"
                autoComplete="current-password"
              />
              <InputGroupAddon align="end">
                <InputGroupButton
                  aria-label={revealed ? "Ocultar contraseña" : "Mostrar contraseña"}
                  aria-pressed={revealed}
                  onClick={() => update("revealed", !revealed)}
                >
                  {revealed ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </FormField>
        ) : null}
      </div>
    );
  })(props, update);
}
