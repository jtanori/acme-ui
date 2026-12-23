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
import { FolderPlus, BookOpen } from "lucide-react";

type EmptyFirstPageProps = {
  projects?: any[];
  status?: "pending" | "error" | "success";
  onRetry?: () => void;
  onCreate?: () => void;
};

export function EmptyFirstPage({
  projects,
  status = "success",
  onRetry,
  onCreate,
}: EmptyFirstPageProps) {
  return (
    <PageContainer>
      <PageHeader>
        <div>
          <PageTitle>Proyectos</PageTitle>
          <PageDescription>Gestiona los proyectos de tu equipo.</PageDescription>
        </div>
        <PageActions>
          <Button><FolderPlus className="mr-2 size-4" />Nuevo proyecto</Button>
        </PageActions>
      </PageHeader>

      <DataState
        status={status}
        data={projects}
        onRetry={onRetry}
        empty={
          <EmptyPage onCreate={onCreate} />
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

function EmptyPage({ onCreate }: { onCreate?: () => void }) {
  return (
    <div className="grid flex-1 place-items-center p-6">
      <Empty className="max-w-md">
        <EmptyMedia variant="icon"><FolderPlus className="size-10" /></EmptyMedia>
        <EmptyTitle>Crea tu primer proyecto</EmptyTitle>
        <EmptyDescription>
          Los proyectos agrupan tareas, documentos y conversaciones de tu equipo.
        </EmptyDescription>
        <EmptyContent>
          <Button onClick={onCreate}><FolderPlus className="mr-2 size-4" />Nuevo proyecto</Button>
          <Button variant="ghost" asChild><a href="/docs">{<BookOpen className="mr-2 size-4" />}Ver documentación</a></Button>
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

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={["rounded-xl border bg-card text-card-foreground shadow-sm p-6", className].filter(Boolean).join(" ")}>
      {children}
    </div>
  );
}

function CardHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={["flex items-start gap-2 mb-3", className].filter(Boolean).join(" ")}>{children}</div>;
}
function CardTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={["font-semibold leading-none", className].filter(Boolean).join(" ")}>{children}</div>;
}
function CardDescription({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={["text-sm text-muted-foreground", className].filter(Boolean).join(" ")}>{children}</div>;
}
function CardContent({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}
