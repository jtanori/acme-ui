import { ThemeToggle } from "@/components/theme-toggle";

export const metadata = {
  title: "Documentación · ACME-UI",
};

const NAV_GROUPS: Array<{ label: string; items: Array<{ label: string; href: string }> }> = [
  {
    label: "Empezar",
    items: [
      { label: "Getting started", href: "/docs/getting-started" },
      { label: "Instalación", href: "/docs/installation" },
      { label: "Arquitectura", href: "/docs/architecture" },
    ],
  },
  {
    label: "Fundamentos",
    items: [
      { label: "Tokens", href: "/docs/tokens" },
      { label: "Theming", href: "/docs/theming" },
      { label: "Superficies", href: "/docs/surfaces" },
      { label: "Estados", href: "/docs/states" },
      { label: "Reglas", href: "/docs/rules" },
    ],
  },
  {
    label: "Ecosistema",
    items: [
      { label: "Distribución", href: "/docs/distribution" },
      { label: "Migración", href: "/docs/migration" },
      { label: "Changelog", href: "/docs/changelog" },
    ],
  },
  {
    label: "Catálogo",
    items: [
      { label: "Componentes", href: "/docs/components" },
      { label: "Bloques", href: "/docs/blocks" },
    ],
  },
];

export default function DocsPageLayout({
  children,
  frontMatter,
}: {
  children: React.ReactNode;
  frontMatter?: Record<string, string | string[] | undefined>;
}) {
  const title =
    frontMatter && typeof frontMatter.title === "string"
      ? frontMatter.title
      : "Documentación";

  return (
    <div className="flex h-svh w-full overflow-hidden bg-background text-foreground">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-sidebar text-sidebar-foreground md:flex">
        <div className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4">
          <a href="/" className="font-bold tracking-tight">ACME-UI</a>
          <span className="ml-auto"><ThemeToggle /></span>
        </div>
        <nav className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="flex flex-col gap-1">
              <span className="px-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {group.label}
              </span>
              {group.items.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="block rounded-md px-2 py-1 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  {item.label}
                </a>
              ))}
            </div>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl p-6 md:p-8">
          <header className="mb-6 border-b border-border pb-4">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
