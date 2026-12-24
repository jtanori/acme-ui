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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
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
  DropdownMenuCheckboxItem,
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
import { Plus, Trash2, ListFilter, X, MoreHorizontal, Inbox } from "lucide-react";

export type CrudUser = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "member" | "viewer";
  status: "active" | "inactive" | "pending";
};

type BadgeVariant = NonNullable<React.ComponentProps<typeof Badge>["variant"]>;

type CrudPageProps = {
  users?: CrudUser[];
  status?: "pending" | "error" | "success";
  onRetry?: () => void;
  onDeleteSelected?: (ids: string[]) => void;
  onCreate?: () => void;
};

export function CrudPage({
  users,
  status = "success",
  onRetry,
  onDeleteSelected,
  onCreate,
}: CrudPageProps) {
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [q, setQ] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState("");
  const [deleteIds, setDeleteIds] = React.useState<string[] | null>(null);

  const filtered = React.useMemo(() => {
    return (users ?? []).filter((u) => {
      const matchQ = `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase());
      const matchRole = !roleFilter || u.role === roleFilter;
      return matchQ && matchRole;
    });
  }, [users, q, roleFilter]);

  const hasActiveFilters = q.length > 0 || roleFilter.length > 0;
  const total = users?.length ?? 0;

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

  const requestDelete = (ids: string[]) => {
    if (ids.length === 0) return;
    setDeleteIds(ids);
  };

  const handleDelete = () => {
    if (!deleteIds) return;
    onDeleteSelected?.(deleteIds);
    setSelected((prev) => {
      const next = new Set(prev);
      for (const id of deleteIds) next.delete(id);
      return next;
    });
    setDeleteIds(null);
  };

  const statusBadge = (s: CrudUser["status"]) => {
    const map: Record<CrudUser["status"], { variant: BadgeVariant; label: string }> = {
      active: { variant: "success", label: "Activo" },
      inactive: { variant: "secondary", label: "Inactivo" },
      pending: { variant: "warning", label: "Pendiente" },
    };
    const m = map[s];
    return <Badge variant={m.variant}>{m.label}</Badge>;
  };

  return (
    <PageContainer>
      <PageHeader>
        <div>
          <PageTitle>Usuarios</PageTitle>
          <PageDescription>{total} miembros en el equipo.</PageDescription>
        </div>
        <PageActions>
          <Button onClick={onCreate}>
            <Plus />Invitar usuario
          </Button>
        </PageActions>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar usuarios…"
          className="w-56"
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="default">
              <ListFilter className="mr-2 size-4" />Rol
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setRoleFilter("")}>Todos</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem
              checked={roleFilter === "admin"}
              onCheckedChange={(checked) => setRoleFilter(checked ? "admin" : "")}
            >
              Administrador
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={roleFilter === "member"}
              onCheckedChange={(checked) => setRoleFilter(checked ? "member" : "")}
            >
              Miembro
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={roleFilter === "viewer"}
              onCheckedChange={(checked) => setRoleFilter(checked ? "viewer" : "")}
            >
              Solo lectura
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            onClick={() => {
              setQ("");
              setRoleFilter("");
            }}
          >
            Limpiar <X className="ml-1 size-4" />
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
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
                      <Skeleton className="h-5 size-8" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          }
          empty={
            hasActiveFilters ? (
              <EmptyBlock
                title="Sin resultados"
                description={`No hay usuarios para "${q || roleFilter}".`}
                actionLabel="Limpiar filtros"
                onAction={() => {
                  setQ("");
                  setRoleFilter("");
                }}
              />
            ) : (
              <EmptyBlock
                title="No hay usuarios"
                description="Invita al primer miembro de tu equipo."
                actionLabel="Invitar usuario"
                onAction={onCreate}
              />
            )
          }
        >
          {(list) => {
            const selectedInList = list.filter((user) => selected.has(user.id)).length;
            const allSelected = list.length > 0 && selectedInList === list.length;
            const someSelected = selectedInList > 0 && selectedInList < list.length;
            return (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={allSelected ? true : someSelected ? "indeterminate" : false}
                        onCheckedChange={(checked) => toggleAll(list, checked === true)}
                        aria-label="Seleccionar todo"
                      />
                    </TableHead>
                    <TableHead>Usuario</TableHead>
                    <TableHead>Correo</TableHead>
                    <TableHead>Rol</TableHead>
                    <TableHead className="w-24">Estado</TableHead>
                    <TableHead className="w-24">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {list.map((user) => {
                    const isSelected = selected.has(user.id);
                    return (
                      <TableRow key={user.id} data-state={isSelected ? "selected" : undefined}>
                        <TableCell className="w-12">
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={(checked) => {
                              setSelected((prev) => {
                                const next = new Set(prev);
                                if (checked) next.add(user.id);
                                else next.delete(user.id);
                                return next;
                              });
                            }}
                          />
                        </TableCell>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell className="text-muted-foreground">{user.email}</TableCell>
                        <TableCell>
                          <span className="text-sm capitalize">{user.role}</span>
                        </TableCell>
                        <TableCell>{statusBadge(user.status)}</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="p-1">
                                <MoreHorizontal className="size-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                              <DropdownMenuItem>Editar</DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                variant="destructive"
                                onClick={() => requestDelete([user.id])}
                              >
                                Eliminar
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
        <div className="flex items-center justify-between border-t px-3 py-2 text-sm text-muted-foreground">
          <span>{selected.size} de {total} seleccionados</span>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              disabled={selected.size === 0}
              onClick={() => requestDelete([...selected])}
            >
              <Trash2 className="mr-1 size-4" /> Eliminar seleccionados
            </Button>
          </div>
        </div>
      </div>

      <AlertDialog open={deleteIds !== null} onOpenChange={(open) => { if (!open) setDeleteIds(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar {deleteIds?.length ?? 0} usuario(s)</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción es irreversible y eliminará los usuarios seleccionados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDelete}>
              Eliminar definitivamente
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageContainer>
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
        {actionLabel && onAction ? (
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

export default CrudPage;
