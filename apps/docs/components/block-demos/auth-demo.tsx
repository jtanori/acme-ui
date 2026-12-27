"use client";

import * as React from "react";
import { Code2, Globe } from "lucide-react";

import { AuthBlock } from "@/components/blocks/auth/page";

import { DemoBar, DemoNote } from "./shared";

/* ── Auth ──────────────────────────────────────────────────────────────── */
function AuthDemo() {
  const [pending, setPending] = React.useState(false);
  const [errors, setErrors] = React.useState<{ email?: string; password?: string } | undefined>(
    undefined,
  );
  const [remember, setRemember] = React.useState(false);
  const [formError, setFormError] = React.useState<string | undefined>(undefined);

  return (
    <div className="flex h-svh flex-col overflow-auto">
      <DemoBar
        note={
          <DemoNote>
            <p className="font-medium">OAuth (no-go / FU1) y contraseña (composición)</p>
            <p className="mt-1 text-muted-foreground">
              Los iconos de marca (GitHub, Google) no existen en el build de
              lucide-react: son assets del consumidor, por eso el demo usa
              iconos genéricos. La visibilidad de la contraseña se compone con
              `InputGroup` (ver contrato `input-group`); `AuthBlock` no lo
              aplica automáticamente. El cambio de contraseña
              (actual/nueva/confirmación) es una composición del consumidor,
              no un modo de `AuthBlock`.
            </p>
          </DemoNote>
        }
      />
      <AuthBlock
        mode="login"
        errors={errors}
        formError={formError}
        isPending={pending}
        brand={
          <span className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="flex size-8 items-center justify-center rounded-lg bg-primary font-semibold text-primary-foreground"
            >
              A
            </span>
            <span className="text-lg font-semibold">Acme</span>
          </span>
        }
        providers={[
          {
            id: "github",
            label: "GitHub",
            icon: <Code2 aria-hidden="true" className="size-4" />,
            onClick: () => {},
          },
          {
            id: "google",
            label: "Google",
            icon: <Globe aria-hidden="true" className="size-4" />,
            onClick: () => {},
          },
        ]}
        rememberMe={remember}
        onRememberMeChange={setRemember}
        onForgotPassword={() => {}}
        legal={
          <>
            Al continuar aceptas nuestros{" "}
            <a href="#" className="underline underline-offset-2">
              Términos
            </a>{" "}
            y la{" "}
            <a href="#" className="underline underline-offset-2">
              Política de privacidad
            </a>
            .
          </>
        }
        onSubmit={(values) => {
          const next: { email?: string; password?: string } = {};
          if (!values.email.includes("@")) {
            next.email = "Introduce un email válido.";
          }
          if (values.password.length < 6) {
            next.password = "La contraseña debe tener al menos 6 caracteres.";
          }
          setErrors(Object.keys(next).length > 0 ? next : undefined);
          setFormError(undefined);
          if (Object.keys(next).length === 0) {
            setPending(true);
            // Respuesta del servidor: el aviso es del formulario, no de un campo.
            setTimeout(() => {
              setPending(false);
              setFormError(
                "El correo o la contraseña no coinciden con ninguna cuenta. Quedan 2 intentos.",
              );
            }, 1200);
          }
        }}
      />
    </div>
  );
}


export { AuthDemo };
