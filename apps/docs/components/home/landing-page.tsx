"use client";

import * as React from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  ExternalLink,
  Layers,
  LayoutGrid,
  Package,
  Palette,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ThemeToggle } from "@/components/theme-toggle";
import { DocsSearch } from "@/components/docs/docs-search";
import { ComponentSandbox } from "@/components/sandbox/component-sandbox";
import { registryItemUrl } from "@/lib/config";
import catalogData from "@/lib/generated/catalog.json";
import siteData from "@/lib/generated/site.json";

interface CatalogSection {
  group: string;
  count: number;
}

interface CatalogTotals {
  items: number;
  ui: number;
  blocks: number;
}

const catalog = catalogData as { sections: CatalogSection[]; totals: CatalogTotals };
const componentCount = catalog.sections
  .filter((section) => section.group === "components")
  .reduce((total, section) => total + section.count, 0);
const blockCount = catalog.totals.blocks;
const itemCount = catalog.totals.items;

const PILLARS = [
  {
    icon: SlidersHorizontal,
    title: "Personalizable",
    description:
      "El código vive en tu repositorio. Modifica estilos, variantes o comportamiento sin luchar contra la librería.",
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
    title: "Accesible por defecto",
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

export function LandingPage({ registryBaseUrl }: { registryBaseUrl: string }) {
  const [copied, setCopied] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const { resolvedTheme, setTheme } = useTheme();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const installCommand = `npx shadcn@latest add ${registryItemUrl("button", registryBaseUrl)}`;
  const embedTheme = resolvedTheme === "dark" ? "dark" : "light";
  const registryDomain = `${registryBaseUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "")}/r`;
  const year = new Date().getFullYear();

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
              <span className="h-6 w-6 rounded-sm bg-primary flex items-center justify-center text-primary-foreground font-mono text-xs font-bold shadow-sm">
                A
              </span>
              <span className="flex flex-col leading-none">
                <span className="hidden sm:inline">ACME-UI</span>
                <span className="mt-1 font-mono text-xs font-normal text-muted-foreground">
                  v{siteData.version}
                </span>
              </span>
            </Link>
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
            <DocsSearch />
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
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </div>
        </div>
      </header>

      <main>
      {/* 2. HERO */}
      <section className="relative pt-16 pb-20 md:pt-24 md:pb-28 overflow-hidden border-b border-border/40">
        <div className="container max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col items-start text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1 text-xs text-muted-foreground mb-6">
                <span className="flex size-2 rounded-full bg-primary" />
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
                Componentes accesibles, limpios y personalizables construidos con Tailwind CSS y compatibles con el CLI de shadcn. Copia el código fuente directamente en tu proyecto y mantén el control total.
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

              <div className="w-full max-w-md flex items-center justify-between gap-3 rounded-md border border-border bg-muted/60 px-4 py-3 font-mono text-xs">
                <div
                  role="group"
                  tabIndex={0}
                  aria-label="Comando de instalación"
                  className="flex items-center gap-2 text-muted-foreground overflow-x-auto"
                >
                  <span className="text-primary font-bold">$</span>
                  <span className="text-foreground whitespace-nowrap">{installCommand}</span>
                </div>
                <button
                  type="button"
                  onClick={copyCommand}
                  className="text-muted-foreground hover:text-foreground transition-colors p-1"
                  aria-label="Copiar comando de instalación"
                >
                  {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative mx-auto w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg shadow-black/5">
                <div className="flex items-center justify-between pb-4 border-b border-border mb-5">
                  <div className="flex items-center gap-3">
                    <div className="size-9 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                      <Package className="size-4" />
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-wider text-muted-foreground">Registry en vivo</div>
                      <div className="text-sm font-semibold text-foreground">{registryDomain}</div>
                      <div className="text-xs text-muted-foreground font-mono">{itemCount} items · listo para instalar</div>
                    </div>
                  </div>
                  <Badge variant="success" className="gap-2 font-medium text-xs">
                    <span className="size-2 rounded-full bg-current animate-pulse" />
                    v{siteData.version}
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-5">
                  <div className="rounded-md border border-border bg-muted/30 p-3">
                    <div className="text-xs text-muted-foreground">Componentes</div>
                    <div className="text-sm font-semibold font-mono text-foreground mt-1">{componentCount}</div>
                  </div>
                  <div className="rounded-md border border-border bg-muted/30 p-3">
                    <div className="text-xs text-muted-foreground">Bloques</div>
                    <div className="text-sm font-semibold font-mono text-foreground mt-1">{blockCount}</div>
                  </div>
                  <div className="rounded-md border border-border bg-muted/30 p-3">
                    <div className="text-xs text-muted-foreground">Items</div>
                    <div className="text-sm font-semibold font-mono text-foreground mt-1">{itemCount}</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-medium text-foreground">Modo oscuro</div>
                      <div className="text-xs text-muted-foreground">
                        Aplica el tema a esta página y a las previews en vivo
                      </div>
                    </div>
                    <Switch
                      checked={mounted && resolvedTheme === "dark"}
                      disabled={!mounted}
                      onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
                      aria-label="Modo oscuro"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="size-9 shrink-0 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                        <Palette className="size-4" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-foreground">Tokens semánticos OKLCH</div>
                        <div className="text-xs text-muted-foreground">90 variables por tema, claro y oscuro</div>
                      </div>
                    </div>
                    <Badge variant="secondary" className="text-xs shrink-0">
                      CSS vars
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. BENTO GRID: 4 PILARES */}
      <section className="py-20 md:py-24 border-b border-border/40 bg-muted/20">
        <div className="container max-w-7xl mx-auto px-4 sm:px-8">
          <div className="max-w-2xl mb-16">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-3">
              Diseñado para la velocidad y el control
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Sin cajas negras: el código vive en tu propio repositorio y se adapta a tu marca.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-xl border border-border bg-card p-6 flex flex-col justify-between shadow-sm hover:border-primary/40 transition-colors"
                >
                  <div>
                    <div className="size-10 rounded-md bg-primary/10 text-primary flex items-center justify-center mb-4">
                      <Icon className="size-5" />
                    </div>
                    <h3 className="text-base font-semibold text-foreground mb-2">{pillar.title}</h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">{pillar.description}</p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-border/60 font-mono text-xs text-muted-foreground flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-success" />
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
          <div className="max-w-2xl mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-3">
              Sandbox interactivo
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Prueba variantes y tamaños en tiempo real antes de copiar el código.
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <ComponentSandbox selectable />
          </div>
        </div>
      </section>

      {/* 5. PRODUCTION BLOCK PREVIEWS */}
      <section className="py-20 md:py-24 border-b border-border/40 bg-muted/20">
        <div className="container max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono font-medium text-primary mb-2">
                <Package className="size-4" />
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
              <ChevronRight className="ml-1 size-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {FEATURED_BLOCKS.map((block) => (
              <div key={block.name} className="block">
                <div className="rounded-xl border border-border bg-card p-5 shadow-sm h-full">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-border/60">
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">
                        {block.title}
                      </h3>
                      <p className="text-xs text-muted-foreground">{block.description}</p>
                    </div>
                    <Badge variant="secondary" className="font-mono text-xs">
                      {block.name}
                    </Badge>
                  </div>
                  {mounted ? (
                    <iframe
                      key={`${block.name}-${embedTheme}`}
                      src={`/docs/blocks/${block.name}/embed?theme=${embedTheme}`}
                      title={`Vista previa en vivo: ${block.title}`}
                      loading="lazy"
                      className="h-96 w-full rounded-md border border-border bg-background"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="h-96 w-full rounded-md border border-border bg-muted/40"
                    />
                  )}
                </div>
              </div>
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

          <div className="max-w-md mx-auto flex items-center justify-between gap-3 rounded-md border border-border bg-muted/60 px-4 py-3 font-mono text-xs mb-6">
            <div
              role="group"
              tabIndex={0}
              aria-label="Comando de instalación"
              className="flex items-center gap-2 text-muted-foreground overflow-x-auto"
            >
              <span className="text-primary font-bold">$</span>
              <span className="text-foreground whitespace-nowrap">{installCommand}</span>
            </div>
            <button
              type="button"
              onClick={copyCommand}
              className="text-muted-foreground hover:text-foreground transition-colors p-1"
              aria-label="Copiar comando de instalación"
            >
              {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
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
              Explorar los {componentCount} componentes
            </Link>
          </div>
        </div>
      </section>

      </main>

      {/* 7. FOOTER */}
      <footer className="mt-auto border-t border-border/80 bg-background py-8 text-xs text-muted-foreground">
        <div className="container max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="size-5 rounded-xs bg-primary flex items-center justify-center text-primary-foreground font-mono text-xs font-bold">
              A
            </span>
            <span className="font-semibold text-foreground">ACME-UI</span>
            <span>— © {year} ACME-UI. Todos los derechos reservados.</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/docs" className="hover:text-foreground transition-colors">
              Documentación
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
