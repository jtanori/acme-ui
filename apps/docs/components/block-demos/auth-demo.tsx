"use client";

import * as React from "react";
import { Code2, Globe } from "lucide-react";

import { AuthBlock } from "@/components/blocks/auth/page";
import type {
  AuthErrors,
  AuthMode,
  AuthSuccess,
  AuthValues,
} from "@/components/blocks/auth/page";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

import { DemoBar, DemoNote } from "./shared";

const MODES: Array<{ value: AuthMode; label: string }> = [
  { value: "login", label: "Login" },
  { value: "register", label: "Registro" },
  { value: "recovery", label: "Recuperación" },
  { value: "reset-password", label: "Reset" },
  { value: "verification", label: "Verificación" },
  { value: "change-password", label: "Cambio de contraseña" },
];

const brand = (
  <span className="flex items-center gap-2">
    <span
      aria-hidden="true"
      className="flex size-8 items-center justify-center rounded-lg bg-primary font-semibold text-primary-foreground"
    >
      A
    </span>
    <span className="text-lg font-semibold">Acme</span>
  </span>
);

function AuthDemo() {
  const [mode, setMode] = React.useState<AuthMode>("login");
  const [lastAction, setLastAction] = React.useState("Ninguna");
  const [pending, setPending] = React.useState(false);
  const [resending, setResending] = React.useState(false);
  const [errors, setErrors] = React.useState<AuthErrors | undefined>(undefined);
  const [remember, setRemember] = React.useState(false);
  const [terms, setTerms] = React.useState(false);
  const [formError, setFormError] = React.useState<string | undefined>(undefined);
  const [success, setSuccess] = React.useState<AuthSuccess | undefined>(undefined);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setPending(false);
    setResending(false);
    setErrors(undefined);
    setRemember(false);
    setTerms(false);
    setFormError(undefined);
    setSuccess(undefined);
    setLastAction("Ninguna");
  };

  const providers = [
    {
      id: "github",
      label: "GitHub",
      icon: <Code2 aria-hidden="true" className="size-4" />,
      onClick: () => setLastAction("OAuth GitHub (demo)"),
    },
    {
      id: "google",
      label: "Google",
      icon: <Globe aria-hidden="true" className="size-4" />,
      onClick: () => setLastAction("OAuth Google (demo)"),
    },
  ];

  const successAction = (
    <Button type="button" variant="outline" className="w-full" onClick={() => switchMode("login")}>
      Volver a iniciar sesión
    </Button>
  );

  const submit = (values: AuthValues) => {
    setFormError(undefined);
    setSuccess(undefined);
    const next: AuthErrors = {};

    if (mode === "login") {
      if (!values.email.includes("@")) next.email = "Introduce un email válido.";
      if (values.password.length < 6) {
        next.password = "La contraseña debe tener al menos 6 caracteres.";
      }
      setErrors(Object.keys(next).length > 0 ? next : undefined);
      if (Object.keys(next).length > 0) return;
      setPending(true);
      window.setTimeout(() => {
        setPending(false);
        setFormError(
          "El correo o la contraseña no coinciden con ninguna cuenta. Quedan 2 intentos.",
        );
      }, 900);
      return;
    }

    if (mode === "register") {
      if (values.name.trim().length < 2) next.name = "Introduce tu nombre.";
      if (!values.email.includes("@")) next.email = "Introduce un email válido.";
      if (values.password.length < 8) {
        next.password = "La contraseña debe tener al menos 8 caracteres.";
      }
      setErrors(Object.keys(next).length > 0 ? next : undefined);
      if (Object.keys(next).length > 0) return;
      if (!terms) {
        setFormError("Debes aceptar los términos y la política de privacidad.");
        return;
      }
      setPending(true);
      window.setTimeout(() => {
        setPending(false);
        setSuccess({
          title: "Cuenta creada",
          description: "Revisa tu correo para verificar tu cuenta.",
          action: successAction,
        });
      }, 900);
      return;
    }

    if (mode === "recovery") {
      if (!values.email.includes("@")) next.email = "Introduce un email válido.";
      setErrors(Object.keys(next).length > 0 ? next : undefined);
      if (Object.keys(next).length > 0) return;
      setSuccess({
        title: "Revisa tu correo",
        description: `Enviamos instrucciones de recuperación a ${values.email}.`,
        action: successAction,
      });
      return;
    }

    if (mode === "reset-password") {
      if ((values.newPassword ?? "").length < 8) {
        next.newPassword = "La contraseña debe tener al menos 8 caracteres.";
      }
      if (values.confirmPassword !== values.newPassword) {
        next.confirmPassword = "Las contraseñas no coinciden.";
      }
      setErrors(Object.keys(next).length > 0 ? next : undefined);
      if (Object.keys(next).length > 0) return;
      setSuccess({
        title: "Contraseña actualizada",
        description: "Ya puedes iniciar sesión con tu nueva contraseña.",
        action: successAction,
      });
      return;
    }

    if (mode === "verification") {
      if (!values.email.includes("@")) next.email = "Introduce un email válido.";
      if (!/^\d{6}$/.test(values.code ?? "")) {
        next.code = "Introduce el código de 6 dígitos.";
      }
      setErrors(Object.keys(next).length > 0 ? next : undefined);
      if (Object.keys(next).length > 0) return;
      setSuccess({
        title: "Cuenta verificada",
        description: "El correo quedó verificado en el resultado del consumidor.",
        action: successAction,
      });
      return;
    }

    if (mode === "change-password") {
      if (!values.currentPassword) next.currentPassword = "Introduce tu contraseña actual.";
      if ((values.newPassword ?? "").length < 8) {
        next.newPassword = "La contraseña debe tener al menos 8 caracteres.";
      }
      if (values.confirmPassword !== values.newPassword) {
        next.confirmPassword = "Las contraseñas no coinciden.";
      }
      setErrors(Object.keys(next).length > 0 ? next : undefined);
      if (Object.keys(next).length > 0) return;
      setSuccess({
        title: "Contraseña actualizada",
        description: "Usa tu nueva contraseña en el próximo inicio de sesión.",
        action: successAction,
      });
    }
  };

  return (
    <div className="flex h-svh flex-col overflow-auto">
      <DemoBar
        note={
          <DemoNote>
            <p className="font-medium">Demo consumer-owned</p>
            <p className="mt-1 text-muted-foreground">
              Los iconos de marca (GitHub, Google) son assets del consumidor.
              El demo simula respuestas de servidor y estados de éxito; `AuthBlock`
              solo los muestra si el consumidor los provee. Los tokens, correos y
              sesión reales quedan fuera del bloque.
            </p>
          </DemoNote>
        }
      />
      <div
        data-slot="auth-demo-modes"
        className="flex shrink-0 flex-wrap items-center gap-2 border-b border-border bg-background/90 px-3 py-2"
      >
        <div role="group" aria-label="Pantallas de autenticación" className="flex flex-wrap gap-1">
          {MODES.map((item) => (
            <Button
              key={item.value}
              type="button"
              size="sm"
              variant={mode === item.value ? "default" : "ghost"}
              aria-pressed={mode === item.value}
              className="h-7 px-2 text-xs"
              onClick={() => switchMode(item.value)}
            >
              {item.label}
            </Button>
          ))}
        </div>
        <span className="ml-auto text-xs text-muted-foreground" data-auth-action>
          Última acción: {lastAction}
        </span>
      </div>
      <AuthBlock
        mode={mode}
        errors={errors}
        formError={formError}
        isPending={pending}
        isResending={resending}
        success={success}
        brand={brand}
        providers={providers}
        rememberMe={remember}
        onRememberMeChange={setRemember}
        onForgotPassword={() => switchMode("recovery")}
        defaultValues={mode === "verification" ? { email: "ana@example.com" } : undefined}
        terms={
          <label htmlFor="auth-terms" className="flex items-start gap-2">
            <Checkbox
              id="auth-terms"
              checked={terms}
              onCheckedChange={(checked) => setTerms(checked === true)}
              className="mt-1"
            />
            <span>
              Acepto los términos y la política de privacidad de la demo.
            </span>
          </label>
        }
        footer={
          mode === "login" ? (
            <span>
              ¿No tienes cuenta?{" "}
              <Button
                type="button"
                variant="link"
                size="sm"
                className="h-auto p-0 text-sm"
                onClick={() => switchMode("register")}
              >
                Regístrate
              </Button>
            </span>
          ) : mode === "register" ? (
            <span>
              ¿Ya tienes cuenta?{" "}
              <Button
                type="button"
                variant="link"
                size="sm"
                className="h-auto p-0 text-sm"
                onClick={() => switchMode("login")}
              >
                Inicia sesión
              </Button>
            </span>
          ) : (
            <Button
              type="button"
              variant="link"
              size="sm"
              className="h-auto p-0 text-sm"
              onClick={() => switchMode("login")}
            >
              Volver a iniciar sesión
            </Button>
          )
        }
        legal={
          <span>
            Al continuar aceptas los términos y la política de privacidad de la demo.
          </span>
        }
        onSubmit={submit}
        onResend={
          mode === "verification"
            ? () => {
                setResending(true);
                window.setTimeout(() => {
                  setResending(false);
                  setFormError("No pudimos reenviar el código. Intenta de nuevo.");
                }, 800);
              }
            : undefined
        }
      />
    </div>
  );
}

export { AuthDemo };
