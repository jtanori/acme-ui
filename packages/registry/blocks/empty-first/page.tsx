"use client";

import * as React from "react";
import {
  PageContainer,
  PageHeader,
  PageTitle,
  PageDescription,
  PageActions,
} from "@/components/ui/page";
import { DataState } from "@/components/ui/data-state";
import { Empty, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from "@/components/ui/empty";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderPlus, BookOpen } from "lucide-react";

export type EmptyFirstMessages = {
  title: string;
  description: string;
  createLabel: string;
  emptyTitle: string;
  emptyDescription: string;
  docsLabel: string;
};

export const defaultEmptyFirstMessages: EmptyFirstMessages = {
  title: "Proyectos",
  description: "Gestiona los proyectos de tu equipo.",
  createLabel: "Nuevo proyecto",
  emptyTitle: "Crea tu primer proyecto",
  emptyDescription: "Los proyectos agrupan tareas, documentos y conversaciones de tu equipo.",
  docsLabel: "Ver documentación",
};

function resolveEmptyFirstMessages(messages?: Partial<EmptyFirstMessages>): EmptyFirstMessages {
  return { ...defaultEmptyFirstMessages, ...messages };
}

type EmptyFirstPageProps = {
  projects?: Array<{
    id: string;
    name: string;
    meta?: string;
    description?: string;
  }>;
  status?: "pending" | "error" | "success";
  onRetry?: () => void;
  onCreate?: () => void;
  documentationHref?: string;
  messages?: Partial<EmptyFirstMessages>;
};

export function EmptyFirstPage({
  projects,
  status = "success",
  onRetry,
  onCreate,
  documentationHref = "/docs",
  messages,
}: EmptyFirstPageProps) {
  const t = resolveEmptyFirstMessages(messages);
  return (
    <PageContainer>
      <PageHeader>
        <div>
          <PageTitle>{t.title}</PageTitle>
          <PageDescription>{t.description}</PageDescription>
        </div>
        <PageActions>
          <Button onClick={onCreate}><FolderPlus className="mr-2 size-4" />{t.createLabel}</Button>
        </PageActions>
      </PageHeader>

      <DataState
        status={status}
        data={projects}
        onRetry={onRetry}
        empty={
          <EmptyPage onCreate={onCreate} documentationHref={documentationHref} messages={t} />
        }
        loading={<SkeletonPage />}
      >
        {(list) => (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((project) => (
              <Card key={project.id}>
                <CardHeader>
                  <CardTitle>{project.name}</CardTitle>
                  <CardDescription>{project.meta}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{project.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </DataState>
    </PageContainer>
  );
}

function EmptyPage({
  onCreate,
  documentationHref,
  messages,
}: {
  onCreate?: () => void;
  documentationHref: string;
  messages: EmptyFirstMessages;
}) {
  return (
    <div className="grid flex-1 place-items-center p-6">
      <Empty className="max-w-md">
        <EmptyMedia variant="icon"><FolderPlus className="size-10" /></EmptyMedia>
        <EmptyTitle>{messages.emptyTitle}</EmptyTitle>
        <EmptyDescription>{messages.emptyDescription}</EmptyDescription>
        <EmptyContent>
          <Button onClick={onCreate}><FolderPlus className="mr-2 size-4" />{messages.createLabel}</Button>
          <Button variant="ghost" asChild><a href={documentationHref}><BookOpen className="mr-2 size-4" />{messages.docsLabel}</a></Button>
        </EmptyContent>
      </Empty>
    </div>
  );
}

function SkeletonPage() {
  return (
    <div className="grid flex-1 place-items-center p-6">
      <div className="max-w-md">
        <div className="h-28 rounded-xl bg-muted animate-pulse mb-4" />
        <div className="h-4 w-3/4 rounded-md bg-muted animate-pulse mb-2" />
        <div className="h-4 w-1/2 rounded-md bg-muted animate-pulse" />
      </div>
    </div>
  );
}

export default EmptyFirstPage;
