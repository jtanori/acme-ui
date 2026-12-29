"use client";

import * as React from "react";
import { formatMessage } from "@/lib/utils";
import {
  PageContainer,
  PageHeader,
  PageTitle,
  PageDescription,
  PageActions,
} from "@/components/ui/page";
import { DataState } from "@/components/ui/data-state";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Archive,
  ChevronLeft,
  ChevronRight,
  Inbox,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

export type CrudUser = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "member" | "viewer";
  status: "active" | "inactive" | "pending";
  /** Optional amount cell (mono, right-aligned); column renders with `showAmount`. */
  amount?: string;
};

export type CrudStatusFilter = "all" | CrudUser["status"];

type BadgeVariant = NonNullable<React.ComponentProps<typeof Badge>["variant"]>;

export type CrudMessages = {
  pageTitle: string;
  pageDescription: string;
  inviteUser: string;
  searchPlaceholder: string;
  searchLabel: string;
  filterLabel: string;
  statusAll: string;
  statusActive: string;
  statusInactive: string;
  statusPending: string;
  statusBadgeActive: string;
  statusBadgeInactive: string;
  statusBadgePending: string;
  roleAdmin: string;
  roleMember: string;
  roleViewer: string;
  emptyResultsTitle: string;
  emptySearchDescription: string;
  clearFilters: string;
  emptyTitle: string;
  emptyDescription: string;
  inviteFirst: string;
  selectAll: string;
  tableUser: string;
  tableEmail: string;
  tableRole: string;
  tableStatus: string;
  tableAmount: string;
  tableActions: string;
  selectUser: string;
  actionsFor: string;
  edit: string;
  archive: string;
  delete: string;
  paginationLabel: string;
  previous: string;
  next: string;
  showing: string;
  selectedCount: string;
  clearSelection: string;
  deleteTitle: string;
  deleteDescription: string;
  cancel: string;
  deleteConfirm: string;
};

export const defaultCrudMessages: CrudMessages = {
  pageTitle: "Usuarios",
  pageDescription: "{total} miembros en el equipo.",
  inviteUser: "Invitar usuario",
  searchPlaceholder: "Buscar usuarios…",
  searchLabel: "Buscar usuarios",
  filterLabel: "Filtrar por estado",
  statusAll: "Todos",
  statusActive: "Activos",
  statusInactive: "Inactivos",
  statusPending: "Pendientes",
  statusBadgeActive: "Activo",
  statusBadgeInactive: "Inactivo",
  statusBadgePending: "Pendiente",
  roleAdmin: "Administrador",
  roleMember: "Miembro",
  roleViewer: "Solo lectura",
  emptyResultsTitle: "Sin resultados",
  emptySearchDescription: "No hay usuarios para la búsqueda actual{query}.",
  clearFilters: "Limpiar filtros",
  emptyTitle: "No hay usuarios",
  emptyDescription: "Invita al primer miembro de tu equipo.",
  inviteFirst: "Invitar usuario",
  selectAll: "Seleccionar todo",
  tableUser: "Usuario",
  tableEmail: "Correo",
  tableRole: "Rol",
  tableStatus: "Estado",
  tableAmount: "Monto",
  tableActions: "Acciones",
  selectUser: "Seleccionar {name}",
  actionsFor: "Acciones para {name}",
  edit: "Editar",
  archive: "Archivar",
  delete: "Eliminar",
  paginationLabel: "Paginación",
  previous: "Anterior",
  next: "Siguiente",
  showing: "Mostrando {from}–{to} de {total} usuarios",
  selectedCount: "{count} seleccionados",
  clearSelection: "Limpiar selección",
  deleteTitle: "Eliminar {count} usuario(s)",
  deleteDescription: "Esta acción es irreversible y eliminará los usuarios seleccionados.",
  cancel: "Cancelar",
  deleteConfirm: "Eliminar definitivamente",
};

function resolveCrudMessages(messages?: Partial<CrudMessages>): CrudMessages {
  return { ...defaultCrudMessages, ...messages };
}

type CrudPageProps = {
  users?: CrudUser[];
  status?: "pending" | "error" | "success";
  onRetry?: () => void;
  onDeleteSelected?: (ids: string[]) => void;
  onArchiveSelected?: (ids: string[]) => void;
  onCreate?: () => void;
  /** Render the optional amount column. */
  showAmount?: boolean;
  /** Rows per page (default 8). */
  pageSize?: number;
  /**
   * URL-state adapter (R26): the block emits filter/page changes through
   * these callbacks and never imports a router. Wire them to
   * `useSearchParams` in the consuming page/demo (see docs example).
   */
  search?: string;
  onSearchChange?: (value: string) => void;
  statusFilter?: CrudStatusFilter;
  onStatusFilterChange?: (value: CrudStatusFilter) => void;
  page?: number;
  onPageChange?: (page: number) => void;
  messages?: Partial<CrudMessages>;
};

function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.charAt(0) ?? "";
  const last = words.length > 1 ? (words[words.length - 1]?.charAt(0) ?? "") : "";
  return `${first}${last}`.toUpperCase();
}

/** Compact page list: 1 … current-1 current current+1 … last. */
function pageWindow(current: number, total: number): Array<number | "…"> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [1, total, current - 1, current, current + 1]
    .filter((value, index, arr) => value >= 1 && value <= total && arr.indexOf(value) === index)
    .sort((a, b) => a - b);
  const out: Array<number | "…"> = [];
  pages.forEach((value, index) => {
    const prev = pages[index - 1];
    if (prev !== undefined && value - prev > 1) out.push("…");
    out.push(value);
  });
  return out;
}

export function CrudPage({
  users,
  status = "success",
  onRetry,
  onDeleteSelected,
  onArchiveSelected,
  onCreate,
  showAmount = false,
  pageSize = 8,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  page,
  onPageChange,
  messages,
}: CrudPageProps) {
  const t = resolveCrudMessages(messages);
  const statusTabs: Array<{ value: CrudStatusFilter; label: string }> = [
    { value: "all", label: t.statusAll },
    { value: "active", label: t.statusActive },
    { value: "inactive", label: t.statusInactive },
    { value: "pending", label: t.statusPending },
  ];
  const roleLabels: Record<CrudUser["role"], string> = {
    admin: t.roleAdmin,
    member: t.roleMember,
    viewer: t.roleViewer,
  };
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [deleteIds, setDeleteIds] = React.useState<string[] | null>(null);

  const [internalSearch, setInternalSearch] = React.useState("");
  const [internalStatusFilter, setInternalStatusFilter] = React.useState<CrudStatusFilter>("all");
  const [internalPage, setInternalPage] = React.useState(1);

  const searchValue = search ?? internalSearch;
  const statusFilterValue = statusFilter ?? internalStatusFilter;
  const pageValue = page ?? internalPage;

  const changeSearch = (value: string) => {
    setInternalSearch(value);
    setInternalPage(1);
    onSearchChange?.(value);
    onPageChange?.(1);
  };

  const changeStatusFilter = (value: CrudStatusFilter) => {
    setInternalStatusFilter(value);
    setInternalPage(1);
    onStatusFilterChange?.(value);
    onPageChange?.(1);
  };

  const changePage = (next: number) => {
    setInternalPage(next);
    onPageChange?.(next);
  };

  const filtered = React.useMemo(() => {
    return (users ?? []).filter((u) => {
      const matchQ = `${u.name} ${u.email}`.toLowerCase().includes(searchValue.toLowerCase());
      const matchStatus = statusFilterValue === "all" || u.status === statusFilterValue;
      return matchQ && matchStatus;
    });
  }, [users, searchValue, statusFilterValue]);

  const hasActiveFilters = searchValue.length > 0 || statusFilterValue !== "all";
  const total = users?.length ?? 0;

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(Math.max(1, pageValue), pageCount);
  const pageItems = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const showingFrom = filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const showingTo = Math.min(filtered.length, currentPage * pageSize);

  const clearFilters = () => {
    changeSearch("");
    changeStatusFilter("all");
  };

  const toggleAll = (list: CrudUser[], checked: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      for (const user of list) {
        if (checked) next.add(user.id);
        else next.delete(user.id);
      }
      return next;
    });
  };

  const toggleOne = (id: string, checked: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const clearSelection = (ids?: Iterable<string>) => {
    setSelected((prev) => {
      if (!ids) return new Set();
      const next = new Set(prev);
      for (const id of ids) next.delete(id);
      return next;
    });
  };

  const archiveSelected = (ids: string[]) => {
    if (ids.length === 0) return;
    onArchiveSelected?.(ids);
    clearSelection(ids);
  };

  const requestDelete = (ids: string[]) => {
    if (ids.length === 0) return;
    setDeleteIds(ids);
  };

  const handleDelete = () => {
    if (!deleteIds) return;
    onDeleteSelected?.(deleteIds);
    clearSelection(deleteIds);
    setDeleteIds(null);
  };

  const statusBadge = (s: CrudUser["status"]) => {
    const map: Record<CrudUser["status"], { variant: BadgeVariant; label: string }> = {
      active: { variant: "success", label: t.statusBadgeActive },
      inactive: { variant: "secondary", label: t.statusBadgeInactive },
      pending: { variant: "warning", label: t.statusBadgePending },
    };
    const m = map[s];
    return (
      <Badge variant={m.variant} className="rounded-full">
        {m.label}
      </Badge>
    );
  };

  return (
    <>
      <PageContainer>
        <PageHeader>
          <div>
            <PageTitle>{t.pageTitle}</PageTitle>
            <PageDescription>{formatMessage(t.pageDescription, { total })}</PageDescription>
          </div>
          <PageActions>
            <Button onClick={onCreate}>
              <Plus />{t.inviteUser}
            </Button>
          </PageActions>
        </PageHeader>

        <div className="overflow-hidden rounded-xl border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
            <div className="relative w-full sm:w-64">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                value={searchValue}
                onChange={(e) => changeSearch(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchLabel}
                className="pl-9"
              />
            </div>
            {/* Filtro de lista, no pestañas: no hay panel que cambiar, así que
                `ToggleGroup` da el estado (`role="radio"` + `aria-checked`) y el roving tabindex
                correctos sin prometer un `tabpanel` que no existe. */}
            <ToggleGroup
              type="single"
              size="sm"
              variant="outline"
              value={statusFilterValue}
              onValueChange={(value) => {
                if (!value) return;
                changeStatusFilter(value as CrudStatusFilter);
              }}
              aria-label={t.filterLabel}
            >
              {statusTabs.map((tab) => (
                <ToggleGroupItem key={tab.value} value={tab.value}>
                  {tab.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <DataState
            status={status}
            data={filtered}
            onRetry={onRetry}
            loading={
              <Table>
                <TableBody>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <TableRow key={i} aria-hidden="true">
                      <TableCell className="w-1/4">
                        <Skeleton className="h-5 w-32" />
                      </TableCell>
                      <TableCell className="w-1/4">
                        <Skeleton className="h-5 w-32" />
                      </TableCell>
                      <TableCell className="w-1/4">
                        <Skeleton className="h-5 w-24" />
                      </TableCell>
                      <TableCell className="w-1/4 text-right">
                        <Skeleton className="ml-auto h-5 size-8" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            }
            empty={
              hasActiveFilters ? (
                <EmptyBlock
                  title={t.emptyResultsTitle}
                  description={formatMessage(t.emptySearchDescription, {
                    query: searchValue ? ` "${searchValue}"` : "",
                  })}
                  actionLabel={t.clearFilters}
                  onAction={clearFilters}
                />
              ) : (
                <EmptyBlock
                  title={t.emptyTitle}
                  description={t.emptyDescription}
                  actionLabel={t.inviteFirst}
                  onAction={onCreate}
                />
              )
            }
          >
            {() => {
              const selectedInPage = pageItems.filter((user) => selected.has(user.id)).length;
              const allSelected = pageItems.length > 0 && selectedInPage === pageItems.length;
              const someSelected = selectedInPage > 0 && selectedInPage < pageItems.length;
              return (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox
                          checked={allSelected ? true : someSelected ? "indeterminate" : false}
                          onCheckedChange={(checked) => toggleAll(pageItems, checked === true)}
                          aria-label={t.selectAll}
                        />
                      </TableHead>
                      <TableHead>{t.tableUser}</TableHead>
                      <TableHead>{t.tableEmail}</TableHead>
                      <TableHead>{t.tableRole}</TableHead>
                      <TableHead className="w-24">{t.tableStatus}</TableHead>
                      {showAmount ? <TableHead className="text-right">{t.tableAmount}</TableHead> : null}
                      <TableHead className="w-24 text-right">{t.tableActions}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pageItems.map((user) => {
                      const isSelected = selected.has(user.id);
                      return (
                        <TableRow key={user.id} data-state={isSelected ? "selected" : undefined}>
                          <TableCell className="w-12">
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={(checked) => toggleOne(user.id, checked === true)}
                              aria-label={formatMessage(t.selectUser, { name: user.name })}
                            />
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar aria-hidden="true">
                                <AvatarFallback>{initialsOf(user.name)}</AvatarFallback>
                              </Avatar>
                              <span className="font-medium">{user.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{user.email}</TableCell>
                          <TableCell>
                            <span className="text-sm">{roleLabels[user.role]}</span>
                          </TableCell>
                          <TableCell>{statusBadge(user.status)}</TableCell>
                          {showAmount ? (
                            <TableCell className="text-right font-mono tabular-nums">
                              {user.amount ?? "—"}
                            </TableCell>
                          ) : null}
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="p-1" aria-label={formatMessage(t.actionsFor, { name: user.name })}>
                                  <MoreHorizontal className="size-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem>{t.edit}</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => archiveSelected([user.id])}>
                                  <Archive aria-hidden="true" className="mr-2 size-4" />
                                  {t.archive}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  variant="destructive"
                                  onClick={() => requestDelete([user.id])}
                                >
                                  {t.delete}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              );
            }}
          </DataState>

          {filtered.length > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
              <p className="text-sm text-muted-foreground tabular-nums">
                {formatMessage(t.showing, {
                  from: showingFrom,
                  to: showingTo,
                  total: filtered.length,
                })}
              </p>
              <nav aria-label={t.paginationLabel} className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => changePage(currentPage - 1)}
                >
                  <ChevronLeft aria-hidden="true" className="size-4" />
                  {t.previous}
                </Button>
                {pageWindow(currentPage, pageCount).map((entry, index) =>
                  entry === "…" ? (
                    <span key={`gap-${index}`} aria-hidden="true" className="px-1 text-muted-foreground">
                      …
                    </span>
                  ) : (
                    <Button
                      key={entry}
                      size="sm"
                      variant={entry === currentPage ? "default" : "ghost"}
                      className="min-w-8 px-2 tabular-nums"
                      aria-current={entry === currentPage ? "page" : undefined}
                      onClick={() => changePage(entry)}
                    >
                      {entry}
                    </Button>
                  ),
                )}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= pageCount}
                  onClick={() => changePage(currentPage + 1)}
                >
                  {t.next}
                  <ChevronRight aria-hidden="true" className="size-4" />
                </Button>
              </nav>
            </div>
          ) : null}
        </div>
      </PageContainer>

      {selected.size > 0 ? (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-(--z-popover) flex -translate-x-1/2 items-center gap-2 rounded-xl border bg-popover px-4 py-2 shadow-md"
        >
          <span className="text-sm font-medium whitespace-nowrap tabular-nums">
            {formatMessage(t.selectedCount, { count: selected.size })}
          </span>
          <div aria-hidden="true" className="h-5 w-px bg-border" />
          <Button variant="ghost" size="sm" onClick={() => archiveSelected([...selected])}>
            <Archive aria-hidden="true" className="size-4" />
            {t.archive}
          </Button>
          <Button variant="destructive" size="sm" onClick={() => requestDelete([...selected])}>
            <Trash2 aria-hidden="true" className="size-4" />
            {t.delete}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="px-2"
            aria-label={t.clearSelection}
            onClick={() => clearSelection()}
          >
            <X aria-hidden="true" className="size-4" />
          </Button>
        </div>
      ) : null}

      <AlertDialog open={deleteIds !== null} onOpenChange={(open) => { if (!open) setDeleteIds(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {formatMessage(t.deleteTitle, { count: deleteIds?.length ?? 0 })}
            </AlertDialogTitle>
            <AlertDialogDescription>{t.deleteDescription}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.cancel}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDelete}>
              {t.deleteConfirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function EmptyBlock({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex min-h-64 items-center justify-center p-6">
      <Empty className="max-w-md">
        <EmptyMedia variant="icon">
          <Inbox className="size-10" />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
        {actionLabel ? (
          <EmptyContent>
            <Button size="sm" onClick={onAction}>
              {actionLabel}
            </Button>
          </EmptyContent>
        ) : null}
      </Empty>
    </div>
  );
}
