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
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger, AlertDialogAction, AlertDialogCancel } from "@/components/ui/alert-dialog";
import { Plus, Trash2, Search, ListFilter, X, Save, Loader2 } from "lucide-react";

export type CrudUser = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "member" | "viewer";
  status: "active" | "inactive" | "pending";
};

type CrudPageProps = {
  users?: CrudUser[];
  status?: "pending" | "error" | "success";
  onRetry?: () => void;
  onDeleteSelected?: (ids: string[]) => void;
};

export function CrudPage({
  users,
  status = "success",
  onRetry,
  onDeleteSelected,
}: CrudPageProps) {
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [q, setQ] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState("");

  const filtered = React.useMemo(() => {
    return (users ?? []).filter((u) => {
      const matchQ = `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase());
      const matchRole = !roleFilter || u.role === roleFilter;
      return matchQ && matchRole;
    });
  }, [users, q, roleFilter]);

  const hasActiveFilters = q.length > 0 || roleFilter.length > 0;
  const total = users?.length ?? 0;

  const toggleAll = () => {
    if (selected.size === filtered.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((u) => u.id)));
    }
  };

  const handleDelete = () => {
    onDeleteSelected?.([...selected]);
    setSelected(new Set());
  };

  const statusBadge = (s: CrudUser["status"]) => {
    const map: Record<CrudUser["status"], { variant: keyof typeof Badge; label: string }> = {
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
          <Button><Plus />Invitar usuario</Button>
        </PageActions>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar usuarios…" className="w-56" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="default">
              <ListFilter className="mr-2 size-4" />Rol
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setRoleFilter("")}>Todos</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem checked={roleFilter === "admin"} onCheckedChange={() => setRoleFilter("admin")}>
              Administrador
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem checked={roleFilter === "member"} onCheckedChange={() => setRoleFilter("member")}>
              Miembro
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem checked={roleFilter === "viewer"} onCheckedChange={() => setRoleFilter("viewer")}>
              Solo lectura
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {hasActiveFilters && (
          <Button variant="ghost" onClick={() => { setQ(""); setRoleFilter(""); }}>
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
            <div className="grid gap-2 p-4">
              {[0, 1, 2, 3, 4].map((i) => (
                <TableRow key={i} aria-hidden="true">
                  <TableCell className="w-1/4"><SkeletonInline className="h-5 w-32" /></TableCell>
                  <TableCell className="w-1/4"><SkeletonInline className="h-5 w-32" /></TableCell>
                  <TableCell className="w-1/4"><SkeletonInline className="h-5 w-24" /></TableCell>
                  <TableCell className="w-1/4 text-right"><SkeletonInline className="h-5 size-8" /></TableCell>
                </TableRow>
              ))}
            </div>
          }
          empty={
            q ? (
              <EmptyBlock title="Sin resultados" description={`No hay usuarios para "${q}".`} onRetry={() => setQ("")} />
            ) : (
              <EmptyBlock title="No hay usuarios" description="Invita al primer miembro de tu equipo." onRetry={onRetry} />
            )
          }
        >
          {(list) => (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selected.size > 0 && selected.size === list.length}
                      onCheckedChange={toggleAll}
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
                              if (checked) next.add(user.id); else next.delete(user.id);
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
                              <Dots className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start">
                            <DropdownMenuItem>Editar</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem variant="destructive" onClick={() => setSelected(new Set([user.id]))}>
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
          )}
        </DataState>
        <div className="flex items-center justify-between border-t px-3 py-2 text-sm text-muted-foreground">
          <span>{selected.size} de {total} seleccionados</span>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" disabled={selected.size === 0} onClick={handleDelete}>
              <Trash2 className="mr-1 size-4" /> Eliminar seleccionados
            </Button>
          </div>
        </div>
      </div>

      {selected.size > 0 && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="sm" disabled>
              Eliminar seleccionados
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Eliminar {selected.size} usuario(s)</AlertDialogTitle>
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
      )}
    </PageContainer>
  );
}

function SkeletonInline({ className }: { className: string }) {
  return <div className={className} />;
}

function EmptyBlock({ title, description, onRetry }: { title: string; description: string; onRetry?: () => void }) {
  return (
    <div className="h-64 flex items-center justify-center">
      <EmptyState title={title} description={description} onRetry={onRetry} />
    </div>
  );
}

function Dots({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
      <circle cx="5" cy="12" r="1" />
    </svg>
  );
}
