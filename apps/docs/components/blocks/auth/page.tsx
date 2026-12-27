"use client";

import * as React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";

export type AuthMode = "login" | "register";

export type AuthValues = {
  name: string;
  email: string;
  password: string;
};

type AuthErrors = Partial<Record<keyof AuthValues, string>>;

/** Consumer-supplied OAuth provider (brand icon = consumer asset). */
export type AuthProvider = {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onClick?: () => void;
};

type AuthBlockProps = {
  mode?: AuthMode;
  errors?: AuthErrors;
  /**
   * Error a nivel de formulario (servidor, OAuth, rate limit). Los errores por
   * campo van en `errors`; este se anuncia con `role="alert"` una sola vez.
   */
  formError?: string;
  isPending?: boolean;
  onSubmit: (values: AuthValues) => void;
  /** Legacy single OAuth button; prefer `providers`. */
  onOAuth?: () => void;
  /** OAuth providers rendered side by side (2-up). */
  providers?: AuthProvider[];
  /** Brand lockup rendered above the card. */
  brand?: React.ReactNode;
  /** Card header alignment (default: left, per archetype render). */
  headerAlign?: "left" | "center";
  /** Login only: "Recordarme" checkbox (controlled). */
  rememberMe?: boolean;
  onRememberMeChange?: (value: boolean) => void;
  /** Login only: forgot-password link (href or handler). */
  forgotPasswordHref?: string;
  onForgotPassword?: () => void;
  /** Legal line rendered under the card. */
  legal?: React.ReactNode;
};

export function AuthBlock({
  mode = "login",
  errors,
  formError,
  isPending = false,
  onSubmit,
  onOAuth,
  providers,
  brand,
  headerAlign = "left",
  rememberMe,
  onRememberMeChange,
  forgotPasswordHref,
  onForgotPassword,
  legal,
}: AuthBlockProps) {
  const isLogin = mode === "login";
  const [internalRemember, setInternalRemember] = React.useState(false);
  const rememberValue = rememberMe ?? internalRemember;

  const toggleRemember = (checked: boolean | "indeterminate") => {
    const next = checked === true;
    setInternalRemember(next);
    onRememberMeChange?.(next);
  };

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onSubmit({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      password: String(data.get("password") ?? ""),
    });
  }

  const showOAuthArea = (providers && providers.length > 0) || Boolean(onOAuth);

  return (
    <main className="grid min-h-svh place-items-center bg-muted/40 p-4">
      <div className="grid w-full max-w-sm gap-6">
        {brand ? <div className="flex justify-center">{brand}</div> : null}

        <Card>
          <CardHeader className={headerAlign === "center" ? "text-center" : "text-left"}>
            <CardTitle className="text-xl">
              {isLogin ? "Inicia sesión" : "Crea tu cuenta"}
            </CardTitle>
            <CardDescription>
              {isLogin
                ? "Introduce tu correo y contraseña para continuar."
                : "Completa tus datos para comenzar."}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={submit} className="grid gap-4">
              {formError ? (
                <Alert variant="destructive">
                  <AlertTitle>No pudimos continuar</AlertTitle>
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              ) : null}

              {!isLogin && (
                <FormField label="Nombre" error={errors?.name} required>
                  <Input name="name" required autoComplete="name" />
                </FormField>
              )}

              <FormField label="Email" error={errors?.email} required>
                <Input name="email" type="email" required autoComplete="email" />
              </FormField>

              <FormField label="Contraseña" error={errors?.password} required>
                <Input
                  name="password"
                  type="password"
                  required
                  autoComplete={isLogin ? "current-password" : "new-password"}
                />
              </FormField>

              {isLogin ? (
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor="auth-remember-me"
                    className="flex cursor-pointer items-center gap-2 text-sm"
                  >
                    <Checkbox
                      id="auth-remember-me"
                      checked={rememberValue}
                      onCheckedChange={toggleRemember}
                    />
                    Recordarme
                  </label>
                  {onForgotPassword ? (
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="h-auto p-0 text-xs"
                      onClick={onForgotPassword}
                    >
                      ¿Olvidaste tu contraseña?
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="h-auto p-0 text-xs"
                      asChild
                    >
                      <a href={forgotPasswordHref ?? "#"}>¿Olvidaste tu contraseña?</a>
                    </Button>
                  )}
                </div>
              ) : null}

              <Button type="submit" className="w-full" loading={isPending}>
                {isLogin ? "Entrar" : "Crear cuenta"}
              </Button>
            </form>
          </CardContent>

          {showOAuthArea ? (
            <CardFooter className="flex-col gap-4">
              <div className="flex w-full items-center gap-3 text-xs text-muted-foreground">
                <Separator className="flex-1" />
                o continúa con
                <Separator className="flex-1" />
              </div>

              {providers && providers.length > 0 ? (
                <div className="grid w-full grid-cols-2 gap-3">
                  {providers.map((provider) => (
                    <Button
                      key={provider.id}
                      type="button"
                      variant="outline"
                      onClick={provider.onClick}
                    >
                      {provider.icon}
                      {provider.label}
                    </Button>
                  ))}
                </div>
              ) : (
                <Button variant="outline" className="w-full" onClick={onOAuth}>
                  Continuar con Google
                </Button>
              )}
            </CardFooter>
          ) : null}
        </Card>

        {legal ? (
          <div className="text-center text-xs text-muted-foreground">{legal}</div>
        ) : null}
      </div>
    </main>
  );
}

type OnboardingBlockProps = {
  step: number;
  total: number;
  title: string;
  description: string;
  children: React.ReactNode;
  onBack: () => void;
  onNext: () => void;
  isPending?: boolean;
};

export function OnboardingBlock({
  step,
  total,
  title,
  description,
  children,
  onBack,
  onNext,
  isPending = false,
}: OnboardingBlockProps) {
  if (total < 1) {
    throw new Error("OnboardingBlock requiere total >= 1");
  }

  const isLastStep = step === total;
  const progress = Math.min(100, (step / total) * 100);

  return (
    <main className="grid min-h-svh place-items-center bg-muted/40 p-4">
      <div className="grid w-full max-w-sm gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Paso {step} de {total}</span>
              <span>{Math.round(progress)}%</span>
            </div>

            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>

            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={step}
              className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
            >
              <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
            </div>
          </CardHeader>

          <CardContent>{children}</CardContent>

          <CardFooter className="flex justify-between">
            <Button variant="ghost" disabled={step === 1} onClick={onBack}>
              Atrás
            </Button>
            <Button loading={isPending} onClick={onNext}>
              {isLastStep ? "Finalizar" : "Continuar"}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
