"use client";

import * as React from "react";

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Combobox } from "@/components/ui/combobox";
import { DataState } from "@/components/ui/data-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ErrorState } from "@/components/ui/error-state";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SettingsLayout } from "@/components/ui/settings-layout";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";

const EN = {
  dialog: { close: "Close" },
  sheet: { close: "Close" },
  error: {
    title: "Something went wrong",
    description: "We could not load data. Try again.",
    retryLabel: "Retry",
    retryingLabel: "Retrying…",
  },
  data: { emptyTitle: "No results", emptyDescription: "Nothing to show yet." },
  spinner: { loading: "Loading" },
  pagination: {
    label: "Pagination",
    previous: "Previous",
    next: "Next",
    previousLabel: "Go to previous page",
    nextLabel: "Go to next page",
    ellipsisLabel: "More pages",
  },
  breadcrumb: { label: "Breadcrumb", showHiddenPath: "Show hidden path", more: "More" },
  combobox: {
    placeholder: "Select…",
    empty: "No results.",
    loading: "Loading options…",
    removeValue: "Remove {label}",
    optionsLabel: "Options",
  },
  command: {
    suggestionsLabel: "Suggestions",
    dialogTitle: "Command palette",
    dialogDescription: "Search a command and press Enter.",
  },
  sidebar: { toggleLabel: "Toggle sidebar", toggleTitle: "Toggle sidebar (⌘B / Ctrl+B)" },
  settingsLayout: { sectionsLabel: "Sections" },
};

export function I18nMessagesDemo() {
  const [english, setEnglish] = React.useState(false);

  return (
    <div data-i18n-demo className="grid gap-4 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          Los componentes sin props muestran los defaults ES; con <code>messages</code> se
          sobrescribe la copy sin cambiar el componente.
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setEnglish((value) => !value)}
        >
          {english ? "Ver copy ES" : "Ver copy EN"}
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div data-i18n-error className="rounded-lg border border-border p-3">
          <ErrorState
            onRetry={() => undefined}
            messages={english ? EN.error : undefined}
          />
        </div>
        <div data-i18n-data className="rounded-lg border border-border p-3">
          <DataState
            status="success"
            data={[]}
            messages={english ? EN.data : undefined}
          >
            {() => null}
          </DataState>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Spinner
          data-i18n-spinner
          messages={english ? EN.spinner : undefined}
        />
        <Pagination
          data-i18n-pagination
          messages={english ? EN.pagination : undefined}
        >
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="#" />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#" isActive>
                1
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="#" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div data-i18n-breadcrumb className="rounded-lg border border-border p-3">
          <Breadcrumb messages={english ? EN.breadcrumb : undefined}>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#">Inicio</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbEllipsis />
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <div data-i18n-combobox className="rounded-lg border border-border p-3">
          <Combobox
            aria-label="Mercados i18n"
            multiple
            defaultValues={["mx"]}
            options={[
              { value: "mx", label: "México" },
              { value: "es", label: "España" },
            ]}
            messages={english ? EN.combobox : undefined}
          />
        </div>
        <div data-i18n-command className="rounded-lg border border-border p-3">
          <Command messages={english ? EN.command : undefined}>
            <CommandInput aria-label="Buscar comando" />
            <CommandList>
              <CommandItem value="uno">Uno</CommandItem>
            </CommandList>
          </Command>
        </div>
        <div data-i18n-sidebar className="rounded-lg border border-border p-3">
          <SidebarProvider defaultOpen={false}>
            <SidebarTrigger messages={english ? EN.sidebar : undefined} />
          </SidebarProvider>
        </div>
      </div>

      <div data-i18n-settings className="rounded-lg border border-border p-3">
        <SettingsLayout
          sections={[
            { id: "general", label: "General", content: <p className="text-sm">Contenido</p> },
          ]}
          messages={english ? EN.settingsLayout : undefined}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <Dialog>
          <DialogTrigger asChild>
            <Button type="button" variant="outline" size="sm">
              Abrir diálogo
            </Button>
          </DialogTrigger>
          <DialogContent messages={english ? EN.dialog : undefined}>
            <DialogTitle>Demo de diálogo</DialogTitle>
            <DialogDescription>Contenido de ejemplo.</DialogDescription>
          </DialogContent>
        </Dialog>
        <Sheet>
          <SheetTrigger asChild>
            <Button type="button" variant="outline" size="sm">
              Abrir panel
            </Button>
          </SheetTrigger>
          <SheetContent messages={english ? EN.sheet : undefined}>
            <SheetTitle>Demo de panel</SheetTitle>
            <SheetDescription>Contenido de ejemplo.</SheetDescription>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
