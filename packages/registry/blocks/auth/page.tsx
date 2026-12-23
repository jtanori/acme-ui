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
import { Separator } from "@/components/ui/separator";

export type AuthMode = "login" | "register";

export type AuthValues = {
  name: string;
  email: string;
  password: string;
};

type AuthErrors = Partial<Record<keyof AuthValues, string>>;

type AuthBlockProps = {
  mode?: AuthMode;
  errors?: AuthErrors;
  isPending?: boolean;
  onSubmit: (values: AuthValues) => void;
  onOAuth?: () => void;
};

export function AuthBlock({
  mode = "login",
  errors,
  isPending = false,
  onSubmit,
  onOAuth,
}: AuthBlockProps) {
  const isLogin = mode === "login";

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onSubmit({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      password: String(data.get("password") ?? ""),
    });
  }

  return (
    <main className="grid min-h-svh place-items-center bg-muted/40 p-4">
      <div className="grid w-full max-w-sm gap-6">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-xl">
              {isLogin ? "Bienvenido de regreso" : "Crea tu cuenta"}
            </CardTitle>
            <CardDescription>
              {isLogin
                ? "Introduce tus credenciales para continuar."
                : "Completa tus datos para comenzar."}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={submit} className="grid gap-4">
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

              <Button type="submit" className="w-full" loading={isPending}>
                {isLogin ? "Entrar" : "Crear cuenta"}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="flex-col gap-4">
            <div className="flex w-full items-center gap-3 text-xs text-muted-foreground">
              <Separator className="flex-1" />
              o
              <Separator className="flex-1" />
            </div>

            {onOAuth && (
              <Button variant="outline" className="w-full" onClick={onOAuth}>
                Continuar con Google
              </Button>
            )}
          </CardFooter>
        </Card>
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
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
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
