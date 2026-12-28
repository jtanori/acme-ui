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
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { NavbarBlock } from "@/components/blocks/navbar/page";
import { FooterBlock } from "@/components/blocks/footer/page";
import { ThemeToggle } from "@/components/theme-toggle";
import { DocsSearch } from "@/components/docs/docs-search";
import { ComponentSandbox } from "@/components/sandbox/component-sandbox";
import { AgentPromptGenerator } from "@/components/home/agent-prompt-generator";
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

const NAV_ITEMS = [
  { label: "Componentes", href: "/docs/components" },
  { label: "Bloques", href: "/docs/blocks" },
  { label: "Tokens", href: "/docs/tokens" },
  { label: "Agentes", href: "/docs/agents" },
  { label: "Documentación", href: "/docs" },
];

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
    title: `${blockCount} Bloques de aplicación`,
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

function InstallCommand({ command }: { command: string }) {
  const [copied, setCopied] = React.useState(false);

  const copyCommand = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <InputGroup className="w-full max-w-md bg-muted/60">
      <InputGroupAddon align="start" className="font-mono text-primary">
        $
      </InputGroupAddon>
      <InputGroupInput
        readOnly
        value={command}
        aria-label="Comando de instalación"
        className="font-mono text-xs"
      />
      <InputGroupAddon align="end">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={copyCommand}
          aria-label="Copiar comando de instalación"
        >
          {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
        </Button>
      </InputGroupAddon>
    </InputGroup>
  );
}

export function LandingPage({ registryBaseUrl }: { registryBaseUrl: string }) {
  const [mounted, setMounted] = React.useState(false);
  const { resolvedTheme } = useTheme();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const installCommand = `npx shadcn@latest add ${registryItemUrl("button", registryBaseUrl)}`;
  const embedTheme = resolvedTheme === "dark" ? "dark" : "light";
  const year = new Date().getFullYear();

  const brandGradient: React.CSSProperties = {
    backgroundImage:
      "linear-gradient(90deg, var(--gradient-brand-from), var(--gradient-brand-via), var(--gradient-brand-to))",
  };

  return (
    <div className="min-h-svh bg-background text-foreground flex flex-col selection:bg-primary/20 selection:text-primary">
      <NavbarBlock
        brand={
          <span className="flex items-center gap-2 font-semibold tracking-tight text-foreground">
            <span className="flex size-6 items-center justify-center rounded-sm bg-primary font-mono text-xs font-bold text-primary-foreground shadow-sm">
              A
            </span>
            <span className="flex flex-col leading-none">
              <span className="hidden sm:inline">ACME-UI</span>
              <span className="mt-1 font-mono text-xs font-normal text-muted-foreground">
                v{siteData.version}
              </span>
            </span>
          </span>
        }
        brandHref="/"
        items={NAV_ITEMS}
        ctaLabel="Empezar"
        ctaHref="/docs"
        navLabel="Navegación principal"
        linkComponent={Link}
        actions={
          <div className="flex items-center gap-1">
            <DocsSearch />
            <ThemeToggle />
            <Button variant="ghost" size="icon" asChild className="hidden sm:inline-flex">
              <a
                href="https://github.com/jtanori/acme-ui"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
              >
                <ExternalLink className="size-4" />
              </a>
            </Button>
          </div>
        }
      />

      <main>
        {/* 1. HERO */}
        <section className="relative pt-16 pb-20 md:pt-24 md:pb-28 overflow-hidden border-b border-border/40">
          <div className="container max-w-7xl mx-auto px-4 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 flex flex-col items-start text-left">
                <Badge
                  variant="outline"
                  className="mb-6 gap-2 rounded-full bg-muted/50 px-3 py-1 text-xs text-muted-foreground"
                >
                  <span className="flex size-2 rounded-full bg-primary" />
                  <span className="font-medium text-foreground">Tokens OKLCH</span>
                  <span className="text-border">|</span>
                  <span>Radix UI Primitives</span>
                </Badge>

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
                  <Button asChild size="lg" className="h-10 px-5 text-sm font-medium">
                    <Link href="/docs/components">
                      Explorar componentes
                      <ArrowRight className="ml-2 size-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg" className="h-10 px-5 text-sm font-medium">
                    <Link href="/docs">Documentación</Link>
                  </Button>
                </div>

                <InstallCommand command={installCommand} />
              </div>

              <div className="lg:col-span-5">
                <AgentPromptGenerator
                  registryBaseUrl={registryBaseUrl}
                  className="mx-auto w-full max-w-md"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. BENTO GRID: 4 PILARES */}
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
                  <Card
                    key={pillar.title}
                    className="flex flex-col justify-between shadow-sm transition-colors hover:border-primary/40"
                  >
                    <CardHeader>
                      <div className="size-10 rounded-md bg-primary/10 text-primary flex items-center justify-center mb-4">
                        <Icon className="size-5" />
                      </div>
                      <CardTitle className="text-base">{pillar.title}</CardTitle>
                      <CardDescription className="text-xs leading-relaxed">
                        {pillar.description}
                      </CardDescription>
                    </CardHeader>
                    <CardFooter className="mt-6 gap-2 border-t border-border/60 pt-4 font-mono text-xs text-muted-foreground">
                      <CheckCircle2 className="size-4 text-success" />
                      <span>{pillar.note}</span>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. LIVE INTERACTIVE SANDBOX */}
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

        {/* 4. PRODUCTION BLOCK PREVIEWS */}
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
              <Button asChild variant="outline" size="sm" className="h-8 text-xs font-medium">
                <Link href="/docs/blocks">
                  Ver los {blockCount} bloques
                  <ChevronRight className="ml-1 size-4" />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {FEATURED_BLOCKS.map((block) => (
                <Card key={block.name} className="block h-full shadow-sm">
                  <CardHeader className="mb-4 border-b border-border/60 pb-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <CardTitle className="text-sm">{block.title}</CardTitle>
                        <CardDescription className="text-xs">{block.description}</CardDescription>
                      </div>
                      <Badge variant="secondary" className="font-mono text-xs">
                        {block.name}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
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
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* 5. INSTALL CTA */}
        <section className="py-20 md:py-24 text-center">
          <div className="container max-w-4xl mx-auto px-4 sm:px-8">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-4">
              Empieza a construir en minutos
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto mb-8">
              Añade componentes individuales mediante el CLI o clona los bloques completos listos para producción.
            </p>

            <div className="mx-auto mb-6 flex justify-center">
              <InstallCommand command={installCommand} />
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button asChild size="lg" className="h-10 px-6 text-sm font-medium">
                <Link href="/docs">
                  Ver Documentación
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-10 px-6 text-sm font-medium">
                <Link href="/docs/components">Explorar los {componentCount} componentes</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <div className="mt-auto">
        <FooterBlock
          brand="ACME-UI"
          tagline="Design system compatible con shadcn/ui sobre tokens OKLCH, contratos inmutables y máquinas de estado."
          columns={[
            {
              title: "Producto",
              links: [
                { label: "Componentes", href: "/docs/components" },
                { label: "Bloques", href: "/docs/blocks" },
                { label: "Agentes", href: "/docs/agents" },
              ],
            },
            {
              title: "Recursos",
              links: [
                { label: "Documentación", href: "/docs" },
                { label: "Tokens", href: "/docs/tokens" },
                { label: "Reglas", href: "/docs/rules" },
              ],
            },
            {
              title: "Proyecto",
              links: [
                { label: "Adopción", href: "/docs/adoption" },
                { label: "Distribución", href: "/docs/distribution" },
                { label: "Changelog", href: "/docs/changelog" },
              ],
            },
          ]}
          socials={[
            { label: "GitHub", href: "https://github.com/jtanori/acme-ui", icon: "globe" },
          ]}
          legal={`© ${year} ACME-UI. Todos los derechos reservados.`}
          linkComponent={Link}
        />
      </div>
    </div>
  );
}
