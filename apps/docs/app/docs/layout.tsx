import { ThemeToggle } from "@/components/theme-toggle";

export const metadata = {
  title: "Documentación · ACME-UI",
};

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
    <div className="flex h-svh w-full overflow-hidden">
      <aside className="hidden w-64 flex-shrink-0 border-r border-border bg-card/50 md:flex">
        <nav className="h-full overflow-y-auto p-4 space-y-2">
          <div className="flex items-center gap-2 px-2 mb-6">
            <span className="font-bold tracking-tight">ACME-UI</span>
          </div>
          <ThemeToggle />
          <div className="mt-4 space-y-1">
            {["Getting started", "Instalación", "Arquitectura", "Tokens", "Superficies", "Estados", "Reglas", "Distribución", "Migración", "Changelog", "Componentes", "Bloques"].map((section) => (
              <a key={section} href={`/docs/${section.toLowerCase().replace(" ", "-")}`} className="text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded">
                {section}
              </a>
            ))}
          </div>
        </nav>
      </aside>
      <main className="flex-1 overflow-y-auto p-6 md:p-8">
        <header className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        </header>
        {children}
      </main>
    </div>
  );
}
