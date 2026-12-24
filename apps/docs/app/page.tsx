"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Copy,
  Terminal,
  ShieldCheck,
  Sparkles,
  Layers,
  Cpu,
  RefreshCw,
  Palette,
  AlertCircle,
  FolderOpen,
  CheckCircle2,
  ExternalLink,
  Sliders,
  Moon,
  Sun,
  BookOpen,
} from "lucide-react";

import { useTheme } from "next-themes";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardAction,
  CardFooter,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DataState } from "@/components/ui/data-state";
import { ErrorState } from "@/components/ui/error-state";
import { Empty, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from "@/components/ui/empty";
import { registryItemUrl } from "@/lib/config";

export default function LandingPage() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const [sandboxState, setSandboxState] = React.useState<"success" | "loading" | "error" | "empty">("success");
  const [buttonLoading, setButtonLoading] = React.useState(false);
  const [brandHue, setBrandHue] = React.useState(265);

  const mockClients = [
    { name: "Acme Corp", email: "billing@acme.corp", plan: "Enterprise", status: "Active" },
    { name: "Stark Industries", email: "tony@stark.com", plan: "Pro", status: "Active" },
    { name: "Wayne Enterprises", email: "bruce@wayne.tech", plan: "Pro", status: "Active" },
  ];

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const installCommand = `npx shadcn@latest add ${registryItemUrl("theme-base")}`;

  const copyInstall = () => {
    navigator.clipboard.writeText(installCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const dynamicPrimaryStyle = {
    "--primary": `oklch(0.60 0.22 ${brandHue})`,
    "--ring": `oklch(0.60 0.22 ${brandHue})`,
  } as React.CSSProperties;

  return (
    <div className="relative min-h-svh bg-background text-foreground selection:bg-primary/20 selection:text-primary">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.15),rgba(255,255,255,0))] dark:bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.1),rgba(0,0,0,0))]" />

      {/* 1. NAVBAR */}
      <header className="sticky top-0 z-20 w-full border-b border-border/80 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold shadow-sm">
              A
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tight text-lg">ACME-UI</span>
              <Badge variant="outline" className="hidden sm:inline-flex text-[11px] font-mono">
                v1.0.0
              </Badge>
            </div>
          </div>

          <nav className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/docs"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Documentación
            </Link>
            <Link
              href="/docs/rules"
              className="hidden md:inline-block text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              SPEC (35 Reglas)
            </Link>
            <Link
              href="/docs/components/button"
              className="hidden sm:inline-block text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Componentes
            </Link>

            <Separator orientation="vertical" className="h-5 mx-1" />

            <Button
              variant="ghost"
              size="icon"
              aria-label="Alternar tema"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            >
              {mounted && (resolvedTheme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />)}
            </Button>

            <Link
              href="https://github.com/jtanori/acme-ui"
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "ghost", size: "icon" })}
              aria-label="GitHub"
            >
              <ExternalLink className="size-4" />
            </Link>

            <Link
              href="/docs/getting-started"
              className={buttonVariants({ variant: "default", size: "sm" })}
            >
              Empezar
            </Link>
          </nav>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="container mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-8 sm:pt-24 lg:pt-32">
        <div className="flex flex-col items-center text-center">
          <Link
            href="/docs/rules"
            className="group mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground shadow-sm"
          >
            <ShieldCheck className="size-3.5 text-success" />
            <span>35 Reglas Inviolables de Ingeniería</span>
            <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <h1 className="max-w-4xl text-4xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
            El Design System de{" "}
            <span className="bg-gradient-to-r from-primary via-info to-chart-1 bg-clip-text text-transparent">
              Grado Ingeniería
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-base text-muted-foreground sm:text-xl sm:leading-8">
            Arquitectura compatible con shadcn/ui construida sobre tokens OKLCH de 3 capas, máquinas de
            estado universales y contratos inmutables. Código que posees, sin lock-in.
          </p>

          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
            <Link
              href="/docs/getting-started"
              className={buttonVariants({ size: "lg", className: "gap-2 px-6 shadow-md" })}
            >
              <BookOpen className="size-4" />
              Explorar Documentación
            </Link>
            <Link
              href="/docs/components/button"
              className={buttonVariants({ variant: "outline", size: "lg", className: "gap-2" })}
            >
              Ver 30 Componentes
            </Link>
          </div>

          <div className="mt-8 flex w-full max-w-md items-center justify-between rounded-xl border border-border bg-card/80 px-4 py-2.5 font-mono text-xs shadow-sm backdrop-blur-sm sm:text-sm">
            <div className="flex items-center gap-2 overflow-hidden text-muted-foreground">
              <Terminal className="size-4 shrink-0 text-primary" />
              <span className="truncate">{installCommand}</span>
            </div>
            <button
              onClick={copyInstall}
              className="ml-2 flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              aria-label="Copiar comando"
            >
              {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
            </button>
          </div>

          {/* HERO SHOWCASE CARD */}
          <div className="mt-16 sm:mt-24">
            <Card className="overflow-hidden border-border/80 shadow-xl">
              <div className="flex items-center justify-between border-b border-border bg-muted/30 px-4 py-3 sm:px-6">
                <div className="flex items-center gap-2">
                  <div className="size-3 rounded-full bg-destructive/60" />
                  <div className="size-3 rounded-full bg-warning/60" />
                  <div className="size-3 rounded-full bg-success/60" />
                  <span className="ml-2 font-mono text-xs text-muted-foreground">ACME-UI Live Preview</span>
                </div>
                <Badge variant="outline" className="font-mono text-[10px]">
                  OKLCH Native
                </Badge>
              </div>
              <CardContent className="grid gap-6 p-6 sm:p-8 lg:grid-cols-3">
                <div className="space-y-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Botones & Loading States
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="default">Primary</Button>
                    <Button variant="secondary">Secondary</Button>
                    <Button variant="outline">Outline</Button>
                    <Button variant="destructive">Destructive</Button>
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <Button
                      loading={buttonLoading}
                      onClick={() => {
                        setButtonLoading(true);
                        setTimeout(() => setButtonLoading(false), 2000);
                      }}
                    >
                      {buttonLoading ? "Guardando..." : "Click para Probar Loading"}
                    </Button>
                    <Button variant="ghost" size="icon" aria-label="Icono">
                      <Sparkles className="size-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Feedback Semántico (R2)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="default">Default</Badge>
                    <Badge variant="success">Success</Badge>
                    <Badge variant="warning">Warning</Badge>
                    <Badge variant="info">Info</Badge>
                    <Badge variant="destructive">Destructive</Badge>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Kbd>⌘</Kbd>
                    <Kbd>B</Kbd>
                    <span>Toggle Sidebar</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Accesibilidad Nativa
                  </span>
                  <div className="space-y-1.5">
                    <Label htmlFor="hero-email">Correo de Organización</Label>
                    <Input id="hero-email" placeholder="dev@acme.corp" defaultValue="invalido@" aria-invalid="true" />
                    <p className="text-[11px] font-medium text-destructive flex items-center gap-1">
                      <AlertCircle className="size-3" /> Formato de correo inválido
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* 3. BENTO GRID */}
      <section className="container mx-auto max-w-7xl px-4 py-20 sm:px-8 border-t border-border">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Badge variant="secondary" className="mb-3">
            Principios de Arquitectura
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Diseñado para Equipos que no Aceptan Compromisos
          </h2>
          <p className="mt-4 text-muted-foreground text-base sm:text-lg">
            35 reglas contractuales que garantizan que cada componente se comporte exactamente igual en cualquier contexto.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="size-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-2">
                <Cpu className="size-5" />
              </div>
              <CardTitle>Cero Lock-In. Código en tu Repositorio.</CardTitle>
              <CardDescription>
                A diferencia de librerías npm cerradas, los componentes residen en tu carpeta `components/ui`.
                Eres dueño absoluto del código, estilizado con Tailwind CSS v4 y Radix UI.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg bg-muted/50 p-4 font-mono text-xs text-muted-foreground border border-border">
                <p className="text-foreground font-semibold">// R34: Actualizaciones limpias vía shadcn CLI</p>
                <p className="mt-1">$ npx shadcn@latest add @acme/button --overwrite</p>
                <p className="text-success mt-2">✓ components/ui/button.tsx sincronizado sin deriva</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="size-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-2">
                <Palette className="size-5" />
              </div>
              <CardTitle>Modelo OKLCH de 3 Capas</CardTitle>
              <CardDescription>
                Primitivas → Semánticos → Componentes. Uniformidad perceptual en light y dark mode garantizada matemáticamente.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2 font-mono text-xs">
                <div className="flex items-center justify-between rounded p-2 bg-muted/40 border border-border">
                  <span>Capa 1: Primitiva</span>
                  <span className="text-muted-foreground">--neutral-900</span>
                </div>
                <div className="flex items-center justify-between rounded p-2 bg-primary/10 border border-primary/20 text-primary font-medium">
                  <span>Capa 2: Semántico</span>
                  <span>--card</span>
                </div>
                <div className="flex items-center justify-between rounded p-2 bg-muted/40 border border-border">
                  <span>Capa 3: Componente</span>
                  <span className="text-muted-foreground">&lt;Card /&gt;</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="size-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-2">
                <RefreshCw className="size-5" />
              </div>
              <CardTitle>Máquina de Estados R19</CardTitle>
              <CardDescription>
                Resolución estricta e inviolable: &ldquo;pending &gt; error &gt; empty &gt; success&rdquo;. Nunca más un estado asíncrono no gestionado.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-xs font-mono">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Badge variant="outline" className="text-[10px]">1</Badge>
                <span>Pending (Skeletons exactos)</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Badge variant="outline" className="text-[10px]">2</Badge>
                <span>Error (con retry obligatorio)</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Badge variant="outline" className="text-[10px]">3</Badge>
                <span>Empty (vs No-results)</span>
              </div>
              <div className="flex items-center gap-2 text-success font-semibold">
                <Badge variant="success" className="text-[10px]">4</Badge>
                <span>Success (Datos poblados)</span>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="size-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-2">
                <Layers className="size-5" />
              </div>
              <CardTitle>Superficies y Escala Z Inviolable (R15)</CardTitle>
              <CardDescription>
                8 tiers explícitos de z-index (&ldquo;sticky:10&rdquo; &lt; &ldquo;modal:50&rdquo; &lt; &ldquo;tooltip:80&rdquo;) eliminando colisiones y números mágicos en CSS.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs font-mono">
                <div className="rounded border border-border p-2 bg-muted/20">
                  <span className="text-muted-foreground">z-sticky</span>
                  <p className="font-bold text-foreground">10</p>
                </div>
                <div className="rounded border border-border p-2 bg-muted/20">
                  <span className="text-muted-foreground">z-modal</span>
                  <p className="font-bold text-foreground">50</p>
                </div>
                <div className="rounded border border-border p-2 bg-muted/20">
                  <span className="text-muted-foreground">z-popover</span>
                  <p className="font-bold text-foreground">60</p>
                </div>
                <div className="rounded border border-primary/40 p-2 bg-primary/10 text-primary">
                  <span>z-tooltip</span>
                  <p className="font-bold">80</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 4. LIVE SYSTEM SANDBOX */}
      <section className="container mx-auto max-w-7xl px-4 py-20 sm:px-8 border-t border-border">
        <div className="flex flex-col lg:flex-row gap-12 items-start">
          <div className="w-full lg:w-1/3 space-y-6">
            <div>
              <Badge variant="outline" className="mb-2">
                Prueba en Vivo
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                El Laboratorio de Contratos
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Interactúa con los estados asíncronos y observa cómo la rotación de Hue en OKLCH recalcula los contrastes sin romper la interfaz.
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground uppercase">
                Simular Estado (DataState)
              </Label>
              <div className="grid grid-cols-2 gap-2">
                {(["success", "loading", "error", "empty"] as const).map((st) => (
                  <Button
                    key={st}
                    size="sm"
                    variant={sandboxState === st ? "default" : "outline"}
                    onClick={() => setSandboxState(st)}
                    className="capitalize text-xs"
                  >
                    {st}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-border">
              <div className="flex justify-between items-center">
                <Label htmlFor="hue-slider" className="text-xs font-semibold text-muted-foreground uppercase">
                  Rotar Matiz de Marca (H: {brandHue}°)
                </Label>
                <Sliders className="size-3.5 text-muted-foreground" />
              </div>
              <input
                id="hue-slider"
                type="range"
                min="0"
                max="360"
                value={brandHue}
                onChange={(e) => setBrandHue(Number(e.target.value))}
                className="w-full accent-primary cursor-pointer"
              />
              <p className="text-[11px] text-muted-foreground">
                R6: Rotar H manteniendo L (0.60) y C (0.22) garantiza contraste accesible automático.
              </p>
            </div>
          </div>

          <div className="w-full lg:w-2/3" style={dynamicPrimaryStyle}>
            <Card className="min-h-[380px] p-6 flex flex-col justify-between border-2 border-primary/30 shadow-lg">
              <CardHeader className="p-0 pb-4 flex flex-row items-center justify-between border-b border-border">
                <div>
                  <CardTitle className="text-base">Listado de Clientes Activos</CardTitle>
                  <CardDescription className="text-xs">
                    Renderizado controlado por <code>{`DataState status="${sandboxState}"`}</code>
                  </CardDescription>
                </div>
                <Badge variant="default" className="text-xs">
                  Hue: {brandHue}°
                </Badge>
              </CardHeader>

              <CardContent className="p-0 py-6 flex-1 flex items-center justify-center">
                <DataState
                  status={sandboxState === "loading" ? "pending" : sandboxState === "empty" ? "success" : sandboxState}
                  data={sandboxState === "empty" ? undefined : mockClients}
                  onRetry={() => setSandboxState("loading")}
                  error={
                    <ErrorState
                      title="Falla de Conexión"
                      description="No se pudo sincronizar con el cluster de base de datos."
                      onRetry={() => setSandboxState("success")}
                    />
                  }
                  empty={
                    <Empty>
                      <EmptyMedia>
                        <FolderOpen className="size-10 text-muted-foreground" />
                      </EmptyMedia>
                      <EmptyTitle>No hay clientes registrados</EmptyTitle>
                      <EmptyDescription>
                        Comienza creando el primer registro de tu organización.
                      </EmptyDescription>
                      <EmptyContent>
                        <Button size="sm" onClick={() => setSandboxState("success")}>
                          Crear Cliente
                        </Button>
                      </EmptyContent>
                    </Empty>
                  }
                >
                  {(clients) => (
                    <div className="w-full space-y-3">
                      {clients.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-3 rounded-lg border border-border bg-card/60"
                        >
                          <div className="flex items-center gap-3">
                            <div className="size-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                              {item.name[0]}
                          </div>
                          <div>
                            <p className="text-sm font-medium leading-none">{item.name}</p>
                            <p className="text-xs text-muted-foreground mt-1">{item.email}</p>
                          </div>
                        </div>
                        <Badge variant="success" className="text-xs">
                          {item.plan}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
                </DataState>
              </CardContent>

              <CardFooter className="p-0 pt-4 border-t border-border flex justify-between items-center text-xs text-muted-foreground">
                <span>
                  Estado: <strong className="text-foreground capitalize">{sandboxState}</strong>
                </span>
                <span className="flex items-center gap-1 text-success">
                  <CheckCircle2 className="size-3.5" /> Contrato R19 Verificado
                </span>
              </CardFooter>
            </Card>
          </div>
        </div>
      </section>

      {/* 5. ARQUETIPOS Y BLOQUES */}
      <section className="container mx-auto max-w-7xl px-4 py-20 sm:px-8 border-t border-border">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <Badge variant="secondary" className="mb-2">
            8 Arquetipos Listos
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            De Componentes a Páginas Completas en Segundos
          </h2>
          <p className="mt-4 text-muted-foreground">
            Estructuras completas con routing, mobile offcanvas y manejo de estado incluidas en el registry.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "Shell de Aplicación", desc: "Sidebar colapsable con ⌘B, cookies y header dinámico.", href: "/docs/blocks/shell" },
            { title: "Dashboard Analítico", desc: "KPIs con deltas porcentuales, gráficos y data-state.", href: "/docs/blocks/dashboard" },
            { title: "Panel de 3 Columnas", desc: "Listas, hilos centrales y recursos colapsables.", href: "/docs/blocks/three-column" },
            { title: "Settings con SaveBar", desc: "Detección isDirty y barra fija flotante de guardado.", href: "/docs/blocks/settings" },
          ].map((block, i) => (
            <Link key={i} href={block.href} className="group">
              <Card className="h-full transition-all group-hover:border-foreground/30 group-hover:shadow-md">
                <CardHeader>
                  <CardTitle className="text-base group-hover:text-primary transition-colors flex items-center justify-between">
                    {block.title}
                    <ArrowRight className="size-4 opacity-0 transition-opacity group-hover:opacity-100" />
                  </CardTitle>
                  <CardDescription className="text-xs mt-2">{block.desc}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. CTA FINAL & FOOTER */}
      <footer className="border-t border-border bg-card/40">
        <div className="container mx-auto max-w-7xl px-4 py-16 sm:px-8 text-center flex flex-col items-center">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Comienza a Construir con ACME-UI
          </h2>
          <p className="mt-3 max-w-xl text-sm text-muted-foreground">
            Instala el tema base y añade componentes individualmente según los necesites.
          </p>

          <div className="mt-8 flex flex-wrap gap-4 justify-center">
            <Link href="/docs/installation" className={buttonVariants({ size: "lg" })}>
              Guía de Instalación
            </Link>
            <Link href="/docs/rules" className={buttonVariants({ variant: "outline", size: "lg" })}>
              Leer el SPEC.md
            </Link>
          </div>

          <Separator className="my-12" />

          <div className="w-full flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-4">
            <p>© {new Date().getFullYear()} ACME-UI. Arquitectura inspirada en shadcn/ui. Licencia MIT.</p>
            <div className="flex items-center gap-6">
              <Link href="/docs/architecture" className="hover:text-foreground">Arquitectura</Link>
              <Link href="/docs/theming" className="hover:text-foreground">Temas OKLCH</Link>
              <Link href="/docs/distribution" className="hover:text-foreground">Distribución</Link>
              <Link href="/api/health" className="hover:text-foreground">API Health</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
