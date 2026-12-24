"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  Layers,
  LayoutGrid,
  Package,
  RefreshCw,
  Server,
  ShieldCheck,
  Sliders,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "@/components/theme-toggle";
import { registryItemUrl } from "@/lib/config";

type SandboxVariant = "default" | "secondary" | "destructive" | "outline";
type SandboxSize = "sm" | "default" | "lg";

const PILLARS = [
  {
    icon: Code2,
    title: "Copia y pega el código",
    description:
      "Control absoluto del código fuente. Modifica estilos, comportamiento y lógica directamente en tu aplicación.",
    note: "Zero vendor lock-in",
  },
  {
    icon: Layers,
    title: "Tokens semánticos OKLCH",
    description:
      "Escala de color perceptualmente uniforme con soporte nativo para modo claro, oscuro y temas dinámicos.",
    note: "WCAG AAA contrast",
  },
  {
    icon: ShieldCheck,
    title: "Accesibilidad Radix UI",
    description:
      "Primitivas WAI-ARIA completas: navegación por teclado, gestión de foco, trampas de diálogo y lectores de pantalla.",
    note: "WAI-ARIA 1.2 compliant",
  },
  {
    icon: LayoutGrid,
    title: "8 Bloques de aplicación",
    description:
      "Patrones SaaS completos: Shell de navegación, Dashboard con gráficos, vistas CRUD, Master-Detail y Settings.",
    note: "Composición modular",
  },
];

const FEATURED_BLOCKS = [
  {
    name: "dashboard",
    title: "Dashboard",
    description: "Panel analítico con KPIs e ingresos mensuales",
  },
  {
    name: "crud",
    title: "CRUD",
    description: "Gestión de clientes, filtros, toolbar y acciones masivas",
  },
  {
    name: "master-detail",
    title: "Master-Detail",
    description: "Lista dividida con panel detallado de facturación",
  },
  {
    name: "settings",
    title: "Settings",
    description: "Configuración, perfil, preferencias y zonas de peligro",
  },
];

function BlockPreview({ name }: { name: string }) {
  if (name === "dashboard") {
    return (
      <div className="rounded-[8px] border border-border bg-muted/40 p-4 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <div className="p-2.5 rounded-[6px] bg-card border border-border/80">
            <div className="text-[10px] text-muted-foreground">Ingresos</div>
            <div className="text-sm font-bold font-mono text-foreground mt-0.5">€48.230</div>
            <div className="text-[10px] text-success font-medium mt-0.5">+12% este mes</div>
          </div>
          <div className="p-2.5 rounded-[6px] bg-card border border-border/80">
            <div className="text-[10px] text-muted-foreground">Facturas</div>
            <div className="text-sm font-bold font-mono text-foreground mt-0.5">128</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">14 pendientes</div>
          </div>
        </div>
        <div className="h-16 rounded-[6px] bg-card border border-border/80 p-2 flex items-end gap-1.5 justify-between">
          {[40, 65, 30, 85, 55, 95, 75, 100].map((height, index) => (
            <div
              key={index}
              className="flex-1 bg-primary/20 hover:bg-primary rounded-t-[2px] transition-all"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (name === "crud") {
    return (
      <div className="rounded-[8px] border border-border bg-muted/40 p-4 space-y-2">
        <div className="flex items-center justify-between text-xs pb-1">
          <span className="font-medium text-foreground">Clientes (86)</span>
          <span className="text-[10px] font-mono text-primary font-medium">+ Nuevo cliente</span>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between p-2 rounded-[6px] bg-card border border-border/80 text-xs">
            <div>
              <div className="font-medium text-foreground">Acme Corp</div>
              <div className="text-[10px] text-muted-foreground">contact@acme.com</div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="success" className="text-[10px] py-0 px-1.5">Pagada</Badge>
              <span className="font-mono text-xs font-semibold">€1.420</span>
            </div>
          </div>
          <div className="flex items-center justify-between p-2 rounded-[6px] bg-card border border-border/80 text-xs">
            <div>
              <div className="font-medium text-foreground">Vercel Inc</div>
              <div className="text-[10px] text-muted-foreground">billing@vercel.com</div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="warning" className="text-[10px] py-0 px-1.5">Pendiente</Badge>
              <span className="font-mono text-xs font-semibold">€890</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (name === "master-detail") {
    return (
      <div className="rounded-[8px] border border-border bg-muted/40 p-4 grid grid-cols-12 gap-3">
        <div className="col-span-5 space-y-1.5">
          <div className="p-2 rounded-[6px] bg-primary/10 border border-primary/30 text-xs">
            <div className="font-mono font-bold text-primary">INV-0042</div>
            <div className="text-[10px] text-foreground font-medium">€2.340</div>
          </div>
          <div className="p-2 rounded-[6px] bg-card border border-border/80 text-xs">
            <div className="font-mono font-medium text-muted-foreground">INV-0041</div>
            <div className="text-[10px] text-muted-foreground">€1.100</div>
          </div>
        </div>
        <div className="col-span-7 rounded-[6px] bg-card border border-border/80 p-2.5 text-xs flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="font-bold text-foreground">INV-0042</span>
              <Badge variant="success" className="text-[9px] py-0">Pagada</Badge>
            </div>
            <div className="text-[10px] text-muted-foreground">Cliente: Acme Technologies</div>
          </div>
          <div className="pt-2 border-t border-border/60 flex justify-between font-mono font-bold text-xs">
            <span>Total</span>
            <span>€2.340</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[8px] border border-border bg-muted/40 p-4 space-y-2">
      <div className="p-2.5 rounded-[6px] bg-card border border-border/80 flex items-center justify-between text-xs">
        <div>
          <div className="font-medium text-foreground">Notificaciones por email</div>
          <div className="text-[10px] text-muted-foreground">Resumen semanal de actividad</div>
        </div>
        <span aria-hidden="true" className="inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-primary shadow-sm">
          <span className="ml-auto mr-0.5 block size-4 rounded-full bg-background shadow-sm" />
        </span>
      </div>
      <div className="p-2.5 rounded-[6px] bg-card border border-border/80 flex items-center justify-between text-xs">
        <div>
          <div className="font-medium text-foreground">Tema de la interfaz</div>
          <div className="text-[10px] text-muted-foreground">Claro / Oscuro / Sistema</div>
        </div>
        <Badge variant="outline" className="text-[10px]">Sistema</Badge>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const [copied, setCopied] = React.useState(false);
  const [sandboxVariant, setSandboxVariant] = React.useState<SandboxVariant>("default");
  const [sandboxSize, setSandboxSize] = React.useState<SandboxSize>("default");
  const [sandboxLoading, setSandboxLoading] = React.useState(false);
  const [sandboxDisabled, setSandboxDisabled] = React.useState(false);

  const installCommand = `npx shadcn@latest add ${registryItemUrl("button")}`;
  const sandboxProps = [
    `variant="${sandboxVariant}"`,
    `size="${sandboxSize}"`,
    sandboxLoading ? "loading" : null,
    sandboxDisabled ? "disabled" : null,
  ]
    .filter(Boolean)
    .join(" ");
  const codeSnippet = `<Button ${sandboxProps}>${sandboxLoading ? "Guardando…" : "Guardar cambios"}</Button>`;

  const copyCommand = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(installCommand);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const brandGradient: React.CSSProperties = {
    backgroundImage:
      "linear-gradient(90deg, var(--gradient-brand-from), var(--gradient-brand-via), var(--gradient-brand-to))",
  };

  return (
    <div className="min-h-svh bg-background text-foreground flex flex-col selection:bg-primary/20 selection:text-primary">
      {/* 1. NAVBAR */}
      <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/80 backdrop-blur-md">
        <div className="container max-w-7xl mx-auto flex h-14 items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-foreground">
              <span className="h-6 w-6 rounded-[6px] bg-primary flex items-center justify-center text-primary-foreground font-mono text-xs font-bold shadow-sm">
                A
              </span>
              <span>ACME-UI</span>
            </Link>
            <Badge variant="outline" className="hidden sm:inline-flex text-xs font-mono font-normal text-muted-foreground border-border">
              v1.0.0 · 30 UI · 8 Bloques
            </Badge>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground" aria-label="Navegación principal">
            <Link href="/docs/components" className="hover:text-foreground transition-colors">
              Componentes
            </Link>
            <Link href="/docs/blocks" className="hover:text-foreground transition-colors">
              Bloques
            </Link>
            <Link href="/docs/tokens" className="hover:text-foreground transition-colors">
              Tokens
            </Link>
            <Link href="/docs" className="hover:text-foreground transition-colors">
              Documentación
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <a
              href="https://github.com/jtanori/acme-ui"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="hidden sm:inline-flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <ExternalLink className="size-4" />
            </a>
            <Link
              href="/docs"
              className={buttonVariants({ size: "sm", className: "h-8 px-3 text-xs font-medium" })}
            >
              Empezar
              <ArrowRight className="ml-1.5 size-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* 2. HERO */}
      <section className="relative pt-16 pb-20 md:pt-24 md:pb-28 overflow-hidden border-b border-border/40">
        <div className="container max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col items-start text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1 text-xs text-muted-foreground mb-6">
                <span className="flex size-1.5 rounded-full bg-primary" />
                <span className="font-medium text-foreground">Tokens OKLCH</span>
                <span className="text-border">|</span>
                <span>Radix UI Primitives</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.1] mb-6">
                Un sistema de diseño que{" "}
                <span className="bg-clip-text text-transparent" style={brandGradient}>
                  es tuyo
                </span>
              </h1>

              <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mb-8 leading-relaxed">
                30 componentes UI artesanales y 8 bloques de aplicación SaaS listos para producción. Accesibles por defecto, construidos con Tailwind CSS y compatibles con el CLI de shadcn.
              </p>

              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto mb-8">
                <Link
                  href="/docs/components"
                  className={buttonVariants({ size: "lg", className: "h-10 px-5 text-sm font-medium" })}
                >
                  Explorar componentes
                  <ArrowRight className="ml-2 size-4" />
                </Link>
                <Link
                  href="/docs"
                  className={buttonVariants({ variant: "outline", size: "lg", className: "h-10 px-5 text-sm font-medium" })}
                >
                  Documentación
                </Link>
              </div>

              <div className="w-full max-w-md flex items-center justify-between gap-3 rounded-[8px] border border-border bg-muted/60 px-3.5 py-2.5 font-mono text-xs">
                <div className="flex items-center gap-2 text-muted-foreground overflow-x-auto">
                  <span className="text-primary font-bold">$</span>
                  <span className="text-foreground whitespace-nowrap">{installCommand}</span>
                </div>
                <button
                  type="button"
                  onClick={copyCommand}
                  className="text-muted-foreground hover:text-foreground transition-colors p-1"
                  aria-label="Copiar comando de instalación"
                >
                  {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative mx-auto w-full max-w-md rounded-[14px] border border-border bg-card p-6 shadow-lg shadow-black/5">
                <div className="flex items-center justify-between pb-4 border-b border-border mb-5">
                  <div className="flex items-center gap-3">
                    <div className="size-9 rounded-[8px] bg-primary/10 text-primary flex items-center justify-center">
                      <Server className="size-4" />
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Despliegue en producción</div>
                      <div className="text-sm font-semibold text-foreground">acme-production-eu</div>
                      <div className="text-xs text-muted-foreground font-mono">edge-cluster-04</div>
                    </div>
                  </div>
                  <Badge variant="success" className="gap-1.5 font-medium text-xs">
                    <span className="size-1.5 rounded-full bg-current animate-pulse" />
                    Activo
                  </Badge>
                </div>

                <div className="space-y-4 mb-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Latencia P95</span>
                    <span className="font-mono font-medium text-foreground">18ms</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                    <div className="bg-primary h-full rounded-full w-[24%]" />
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="rounded-[8px] border border-border bg-muted/30 p-2.5">
                      <div className="text-[11px] text-muted-foreground">Disponibilidad</div>
                      <div className="text-sm font-semibold font-mono text-foreground mt-0.5">99.99%</div>
                    </div>
                    <div className="rounded-[8px] border border-border bg-muted/30 p-2.5">
                      <div className="text-[11px] text-muted-foreground">Peticiones / seg</div>
                      <div className="text-sm font-semibold font-mono text-foreground mt-0.5">4.820 req/s</div>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between gap-3">
                  <Button variant="outline" size="sm" className="w-full text-xs font-medium h-8">
                    Métricas
                  </Button>
                  <Button size="sm" className="w-full text-xs font-medium h-8">
                    Desplegar
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. BENTO GRID: 4 PILARES */}
      <section className="py-20 md:py-24 border-b border-border/40 bg-muted/20">
        <div className="container max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-3">
              Arquitectura diseñada para desarrolladores
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Sin dependencias opacas ni cajas negras. El código vive en tu propio repositorio.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-[14px] border border-border bg-card p-6 flex flex-col justify-between shadow-sm hover:border-primary/40 transition-colors"
                >
                  <div>
                    <div className="size-10 rounded-[8px] bg-primary/10 text-primary flex items-center justify-center mb-4">
                      <Icon className="size-5" />
                    </div>
                    <h3 className="text-base font-semibold text-foreground mb-2">{pillar.title}</h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">{pillar.description}</p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-border/60 font-mono text-[11px] text-muted-foreground flex items-center gap-1.5">
                    <CheckCircle2 className="size-3.5 text-success" />
                    <span>{pillar.note}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. LIVE INTERACTIVE SANDBOX */}
      <section className="py-20 md:py-24 border-b border-border/40">
        <div className="container max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-3">
              Sandbox interactivo de componentes
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Comprueba la reactividad, variantes y estados directamente en el navegador.
            </p>
          </div>

          <div className="max-w-4xl mx-auto rounded-[14px] border border-border bg-card shadow-sm overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 border-b border-border bg-muted/30">
              <div className="flex items-center gap-2">
                <Sliders className="size-4 text-primary" />
                <span className="text-xs font-semibold text-foreground font-mono">Controlador de Estado</span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <span className="text-muted-foreground">Cargando:</span>
                  <Switch checked={sandboxLoading} onCheckedChange={setSandboxLoading} aria-label="Estado cargando" />
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <span className="text-muted-foreground">Deshabilitado:</span>
                  <Switch checked={sandboxDisabled} onCheckedChange={setSandboxDisabled} aria-label="Estado deshabilitado" />
                </label>
              </div>
            </div>

            <Tabs defaultValue="preview">
              <div className="px-4 py-2 border-b border-border flex items-center justify-between gap-3">
                <TabsList>
                  <TabsTrigger value="preview">Vista previa</TabsTrigger>
                  <TabsTrigger value="code">Código</TabsTrigger>
                </TabsList>
                <span className="text-[11px] text-muted-foreground font-mono flex items-center gap-1.5">
                  <RefreshCw className="size-3.5" />
                  {sandboxLoading ? "pending" : sandboxDisabled ? "disabled" : "ready"}
                </span>
              </div>
              <div className="p-8 sm:p-12 flex flex-col items-center justify-center min-h-[220px] bg-background/50">
                <TabsContent value="preview" className="w-full flex justify-center">
                  <Button
                    variant={sandboxVariant}
                    size={sandboxSize}
                    loading={sandboxLoading}
                    disabled={sandboxDisabled || sandboxLoading}
                    className="transition-all"
                  >
                    {sandboxLoading ? "Guardando…" : "Guardar cambios"}
                  </Button>
                </TabsContent>
                <TabsContent value="code" className="w-full max-w-xl">
                  <pre className="rounded-[8px] border border-border bg-muted/50 p-4 font-mono text-xs text-foreground overflow-x-auto">
                    {codeSnippet}
                  </pre>
                </TabsContent>
              </div>

              <div className="p-4 border-t border-border bg-muted/10 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground font-medium w-16">Variante:</span>
                  <div className="flex gap-1.5 flex-wrap">
                    {(["default", "secondary", "destructive", "outline"] as const).map((variant) => (
                      <button
                        key={variant}
                        type="button"
                        onClick={() => setSandboxVariant(variant)}
                        aria-pressed={sandboxVariant === variant}
                        className={`px-2.5 py-1 rounded-[6px] border text-xs capitalize transition-colors ${
                          sandboxVariant === variant
                            ? "border-primary bg-primary/10 text-primary font-medium"
                            : "border-border text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {variant}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground font-medium w-16">Tamaño:</span>
                  <div className="flex gap-1.5">
                    {(["sm", "default", "lg"] as const).map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSandboxSize(size)}
                        aria-pressed={sandboxSize === size}
                        className={`px-2.5 py-1 rounded-[6px] border text-xs capitalize transition-colors ${
                          sandboxSize === size
                            ? "border-primary bg-primary/10 text-primary font-medium"
                            : "border-border text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </Tabs>
          </div>
        </div>
      </section>

      {/* 5. PRODUCTION BLOCK PREVIEWS */}
      <section className="py-20 md:py-24 border-b border-border/40 bg-muted/20">
        <div className="container max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono font-medium text-primary mb-2">
                <Package className="size-3.5" />
                <span>PLANTILLAS COMPLETAS</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Bloques listos para producción
              </h2>
            </div>
            <Link
              href="/docs/blocks"
              className={buttonVariants({ variant: "outline", size: "sm", className: "h-8 text-xs font-medium" })}
            >
              Ver los 8 bloques
              <ChevronRight className="ml-1 size-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {FEATURED_BLOCKS.map((block) => (
              <Link key={block.name} href={`/docs/blocks/${block.name}`} className="group block">
                <div className="rounded-[14px] border border-border bg-card p-5 shadow-sm transition-all group-hover:border-primary/50 group-hover:shadow-md h-full">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-border/60">
                    <div>
                      <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                        {block.title}
                      </h3>
                      <p className="text-xs text-muted-foreground">{block.description}</p>
                    </div>
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      {block.name}
                    </Badge>
                  </div>
                  <BlockPreview name={block.name} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. INSTALL CTA */}
      <section className="py-20 md:py-24 text-center">
        <div className="container max-w-4xl mx-auto px-4 sm:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-4">
            Empieza a construir en minutos
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto mb-8">
            Añade componentes individuales mediante el CLI o clona los bloques completos listos para producción.
          </p>

          <div className="max-w-md mx-auto flex items-center justify-between gap-3 rounded-[8px] border border-border bg-muted/60 px-3.5 py-2.5 font-mono text-xs mb-6">
            <div className="flex items-center gap-2 text-muted-foreground overflow-x-auto">
              <span className="text-primary font-bold">$</span>
              <span className="text-foreground whitespace-nowrap">{installCommand}</span>
            </div>
            <button
              type="button"
              onClick={copyCommand}
              className="text-muted-foreground hover:text-foreground transition-colors p-1"
              aria-label="Copiar comando de instalación"
            >
              {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/docs"
              className={buttonVariants({ size: "lg", className: "h-10 px-6 text-sm font-medium" })}
            >
              Ver Documentación
              <ArrowRight className="ml-2 size-4" />
            </Link>
            <Link
              href="/docs/components"
              className={buttonVariants({ variant: "outline", size: "lg", className: "h-10 px-6 text-sm font-medium" })}
            >
              Explorar los 30 componentes
            </Link>
          </div>
        </div>
      </section>

      {/* 7. FOOTER */}
      <footer className="mt-auto border-t border-border/80 bg-background py-8 text-xs text-muted-foreground">
        <div className="container max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="size-5 rounded-[4px] bg-primary flex items-center justify-center text-primary-foreground font-mono text-[10px] font-bold">
              A
            </span>
            <span className="font-semibold text-foreground">ACME-UI</span>
            <span>— © 2025 ACME-UI. Todos los derechos reservados.</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/docs" className="hover:text-foreground transition-colors">
              Docs
            </Link>
            <Link href="/docs/components" className="hover:text-foreground transition-colors">
              Componentes
            </Link>
            <Link href="/docs/blocks" className="hover:text-foreground transition-colors">
              Bloques
            </Link>
            <Link href="/docs/tokens" className="hover:text-foreground transition-colors">
              Tokens
            </Link>
            <Link href="/docs/rules" className="hover:text-foreground transition-colors">
              Reglas
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
