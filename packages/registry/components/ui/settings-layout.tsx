"use client";

import * as React from "react";
import {
  PageContainer,
  PageDescription,
  PageHeader,
  PageTitle,
} from "@/components/ui/page";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type SettingsLayoutMessages = {
  sectionsLabel: string;
};

export const defaultSettingsLayoutMessages: SettingsLayoutMessages = {
  sectionsLabel: "Secciones",
};

export type SettingsLayoutSection = {
  id: string;
  label: string;
  description?: string;
  content: React.ReactNode;
  danger?: boolean;
};

export type SettingsLayoutProps = {
  title?: React.ReactNode;
  description?: React.ReactNode;
  sections: SettingsLayoutSection[];
  /** Show the sticky SaveBar when true. */
  dirty?: boolean;
  /** Controlled pending state for the save button. */
  saving?: boolean;
  onSave?: () => void | Promise<void>;
  onDiscard?: () => void;
  saveLabel?: string;
  discardLabel?: string;
  dirtyLabel?: string;
  dangerTint?: boolean;
  messages?: Partial<SettingsLayoutMessages>;
  className?: string;
};

/**
 * Layout reutilizable para pantallas de configuración: navegación por anclas
 * con scrollspy, cards por sección y SaveBar sticky. No posee valores ni lógica
 * de negocio; el consumidor controla `dirty`, `saving`, `onSave` y `onDiscard`.
 */
export function SettingsLayout({
  title,
  description,
  sections,
  dirty = false,
  saving = false,
  onSave,
  onDiscard,
  saveLabel = "Guardar cambios",
  discardLabel = "Descartar",
  dirtyLabel = "Cambios sin guardar",
  dangerTint = true,
  messages,
  className,
}: SettingsLayoutProps) {
  const t = { ...defaultSettingsLayoutMessages, ...messages };
  const [activeSection, setActiveSection] = React.useState<string | undefined>(undefined);
  const sectionIdsKey = sections.map((section) => section.id).join(",");

  React.useEffect(() => {
    const ids = sectionIdsKey.split(",").filter(Boolean);
    if (ids.length === 0) return;
    setActiveSection((current) => current ?? ids[0]);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );

    for (const id of ids) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [sectionIdsKey]);

  return (
    <PageContainer className={cn("max-w-4xl", className)}>
      {title || description ? (
        <PageHeader>
          <div>
            {title ? <PageTitle>{title}</PageTitle> : null}
            {description ? <PageDescription>{description}</PageDescription> : null}
          </div>
        </PageHeader>
      ) : null}

      <div className="grid gap-8 md:grid-cols-[10rem_1fr]">
        <nav aria-label={t.sectionsLabel} className="flex gap-1 self-start md:sticky md:top-6 md:flex-col">
          {sections.map((section) => {
            const active = activeSection === section.id;
            return (
              <a
                key={section.id}
                href={`#${section.id}`}
                aria-current={active ? "true" : undefined}
                onClick={() => setActiveSection(section.id)}
                className={
                  active
                    ? "rounded-md bg-accent px-3 py-2 text-sm font-medium text-foreground"
                    : "rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
                }
              >
                {section.label}
              </a>
            );
          })}
        </nav>

        <div className="grid min-w-0 gap-6">
          {sections.map((section) => (
            <Card
              key={section.id}
              id={section.id}
              className={cn(
                "scroll-mt-6",
                section.danger && "border-destructive/40",
                section.danger && dangerTint && "bg-destructive/10"
              )}
            >
              <CardHeader>
                <CardTitle className={section.danger ? "text-destructive" : undefined}>
                  {section.label}
                </CardTitle>
                {section.description ? (
                  <CardDescription>{section.description}</CardDescription>
                ) : null}
              </CardHeader>
              <CardContent>{section.content}</CardContent>
            </Card>
          ))}
        </div>
      </div>

      {dirty ? (
        <div
          data-slot="settings-layout-savebar"
          className="sticky bottom-0 z-(--z-sticky) -mx-6 mt-2 flex items-center justify-end gap-2 border-t bg-background/80 px-6 py-3 backdrop-blur-sm"
        >
          <span className="mr-auto text-sm text-muted-foreground">{dirtyLabel}</span>
          <Button variant="ghost" size="sm" onClick={onDiscard}>
            {discardLabel}
          </Button>
          <Button size="sm" loading={saving} disabled={!onSave || saving} onClick={onSave}>
            {saveLabel}
          </Button>
        </div>
      ) : null}
    </PageContainer>
  );
}
