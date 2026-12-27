"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DataState } from "@/components/ui/data-state";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type InvoiceStatus = "paid" | "pending" | "overdue";
type StatusFilter = "all" | InvoiceStatus;
type ColumnKey = "invoice" | "customer" | "status" | "amount" | "issuedAt";
type SortDirection = "asc" | "desc";
type Sort = { key: ColumnKey; direction: SortDirection };

type InvoiceRow = {
  id: string;
  invoice: string;
  customer: string;
  status: InvoiceStatus;
  amount: number;
  issuedAt: string;
};

const PAGE_SIZE = 5;

const COLUMNS: Array<{ key: ColumnKey; label: string; sortable: boolean }> = [
  { key: "invoice", label: "Factura", sortable: true },
  { key: "customer", label: "Cliente", sortable: true },
  { key: "status", label: "Estado", sortable: true },
  { key: "amount", label: "Importe", sortable: true },
  { key: "issuedAt", label: "Emisión", sortable: true },
];

const CUSTOMERS = [
  "Ana Ruiz",
  "Bruno Díaz",
  "Carla Méndez",
  "Diego Soto",
  "Elena Vargas",
  "Fabián Mora",
  "Gabriela Paz",
  "Héctor Luna",
];

const INVOICES: InvoiceRow[] = Array.from({ length: 23 }, (_, index) => {
  const month = String(((index + 1) % 12) + 1).padStart(2, "0");
  const day = String((index % 27) + 1).padStart(2, "0");
  const status: InvoiceStatus = index % 5 === 0 ? "overdue" : index % 3 === 0 ? "pending" : "paid";
  return {
    id: `inv-${index + 1}`,
    invoice: `F-${String(2042 - index).padStart(4, "0")}`,
    customer: CUSTOMERS[index % CUSTOMERS.length],
    status,
    amount: 480 + ((index * 317) % 4200),
    issuedAt: `2026-${month}-${day}`,
  };
});

const STATUS_LABELS: Record<InvoiceStatus, string> = {
  paid: "Pagada",
  pending: "Pendiente",
  overdue: "Vencida",
};

const STATUS_BADGE: Record<InvoiceStatus, "successSoft" | "warningSoft" | "destructiveSoft"> = {
  paid: "successSoft",
  pending: "warningSoft",
  overdue: "destructiveSoft",
};

/**
 * Frontera mock de "servidor": recibe los mismos parámetros que irían a la URL
 * (`page`, `pageSize`, `sort`, `filters`) y devuelve `{ rows, total }`.
 * En una app real, sustituir por `fetch("/api/invoices?" + params)`.
 */
function queryInvoices(params: {
  page: number;
  pageSize: number;
  query: string;
  status: StatusFilter;
  sort: Sort;
}) {
  const needle = params.query.trim().toLocaleLowerCase();
  const filtered = INVOICES.filter((row) => {
    const matchesQuery =
      !needle ||
      row.invoice.toLocaleLowerCase().includes(needle) ||
      row.customer.toLocaleLowerCase().includes(needle);
    const matchesStatus = params.status === "all" || row.status === params.status;
    return matchesQuery && matchesStatus;
  });

  const sorted = [...filtered].sort((a, b) => {
    const key = params.sort.key;
    const left = key === "amount" ? a.amount : a[key];
    const right = key === "amount" ? b.amount : b[key];
    const comparison =
      typeof left === "number" && typeof right === "number"
        ? left - right
        : String(left).localeCompare(String(right), "es");
    return params.sort.direction === "asc" ? comparison : -comparison;
  });

  const start = params.page * params.pageSize;
  return {
    rows: sorted.slice(start, start + params.pageSize),
    total: sorted.length,
  };
}

const currency = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});

export function DataTableDemo() {
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");
  const [sort, setSort] = React.useState<Sort>({ key: "issuedAt", direction: "desc" });
  const [visibleColumns, setVisibleColumns] = React.useState<Record<ColumnKey, boolean>>({
    invoice: true,
    customer: true,
    status: true,
    amount: true,
    issuedAt: true,
  });
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [page, setPage] = React.useState(0);
  const [demoStatus, setDemoStatus] = React.useState<"success" | "pending" | "error">("success");
  const [lastAction, setLastAction] = React.useState("Ninguna");

  const result = React.useMemo(
    () => queryInvoices({ page, pageSize: PAGE_SIZE, query, status: statusFilter, sort }),
    [page, query, sort, statusFilter]
  );
  const pageCount = Math.max(1, Math.ceil(result.total / PAGE_SIZE));

  React.useEffect(() => {
    if (page > pageCount - 1) setPage(pageCount - 1);
  }, [page, pageCount]);

  const pageIds = result.rows.map((row) => row.id);
  const selectedOnPage = pageIds.filter((id) => selected.has(id)).length;
  const allOnPageSelected = pageIds.length > 0 && selectedOnPage === pageIds.length;
  const someOnPageSelected = selectedOnPage > 0 && !allOnPageSelected;

  const toggleSort = (key: ColumnKey) => {
    setPage(0);
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
        : { key, direction: "asc" }
    );
  };

  const toggleRow = (id: string, checked: boolean) => {
    setSelected((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const togglePageSelection = (checked: boolean | "indeterminate") => {
    setSelected((current) => {
      const next = new Set(current);
      for (const id of pageIds) {
        if (checked === true) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  };

  const clearFilters = () => {
    setQuery("");
    setStatusFilter("all");
    setPage(0);
  };

  const sortIcon = (key: ColumnKey) => {
    if (sort.key !== key) return <ArrowUpDown aria-hidden="true" className="size-4" />;
    return sort.direction === "asc" ? (
      <ArrowUp aria-hidden="true" className="size-4" />
    ) : (
      <ArrowDown aria-hidden="true" className="size-4" />
    );
  };

  const sortHeader = (key: ColumnKey, label: string) => (
    <TableHead
      key={key}
      aria-sort={sort.key === key ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}
    >
      <button
        type="button"
        onClick={() => toggleSort(key)}
        className="inline-flex items-center gap-1 rounded-sm text-left outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        {label}
        {sortIcon(key)}
      </button>
    </TableHead>
  );

  const queryString = `page=${page + 1}&pageSize=${PAGE_SIZE}&sort=${sort.key}:${sort.direction}&status=${statusFilter}&q=${encodeURIComponent(query)}`;

  return (
    <div
      data-slot="data-table-demo"
      data-table-recipe="true"
      className="grid gap-4 rounded-xl border border-border bg-card p-4"
    >
      <div className="flex flex-wrap items-end gap-3">
        <div className="grid min-w-56 flex-1 gap-2">
          <Label htmlFor="data-table-search">Buscar facturas</Label>
          <Input
            id="data-table-search"
            type="search"
            placeholder="Factura o cliente…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="data-table-status">Estado</Label>
          <Select
            value={statusFilter}
            onValueChange={(value) => {
              setStatusFilter(value as StatusFilter);
              setPage(0);
            }}
          >
            <SelectTrigger id="data-table-status" className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="paid">Pagadas</SelectItem>
              <SelectItem value="pending">Pendientes</SelectItem>
              <SelectItem value="overdue">Vencidas</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline">
              Columnas
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Columnas visibles</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {COLUMNS.map((column) => (
              <DropdownMenuCheckboxItem
                key={column.key}
                checked={visibleColumns[column.key]}
                onSelect={(event) => event.preventDefault()}
                onCheckedChange={(checked) => {
                  setVisibleColumns((current) => ({ ...current, [column.key]: checked === true }));
                }}
              >
                {column.label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          <span data-table-total>{result.total}</span> resultados ·{" "}
          <span data-table-selected>{selected.size}</span> seleccionadas
        </span>
        <span className="flex flex-wrap items-center gap-2">
          <code data-table-query className="rounded-md bg-muted px-2 py-1">
            {queryString}
          </code>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={selected.size === 0}
            onClick={() => setLastAction(`Exportar ${selected.size} filas`)}
          >
            Exportar selección
          </Button>
          <span data-table-action>Acción: {lastAction}</span>
        </span>
      </div>

      <DataState
        status={demoStatus}
        data={result.rows}
        isEmpty={(rows) => rows.length === 0}
        onRetry={() => setDemoStatus("success")}
        loading={
          <div className="grid gap-2 rounded-xl border border-border p-4" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="grid grid-cols-5 gap-3">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-5 w-20" />
              </div>
            ))}
          </div>
        }
        error={
          <ErrorState
            title="No se pudieron cargar las facturas"
            description="El mock de servidor devolvió un error. Reintenta la consulta."
            onRetry={() => setDemoStatus("success")}
          />
        }
        empty={
          <Empty>
            <EmptyMedia variant="icon" />
            <EmptyTitle>Sin facturas para estos filtros</EmptyTitle>
            <EmptyDescription>Prueba con otro cliente o limpia los filtros.</EmptyDescription>
            <EmptyContent>
              <Button type="button" size="sm" onClick={clearFilters}>
                Limpiar filtros
              </Button>
            </EmptyContent>
          </Empty>
        }
      >
        {(rows) => (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    checked={allOnPageSelected ? true : someOnPageSelected ? "indeterminate" : false}
                    onCheckedChange={togglePageSelection}
                    aria-label="Seleccionar filas de la página"
                    disabled={rows.length === 0}
                  />
                </TableHead>
                {COLUMNS.filter((column) => visibleColumns[column.key]).map((column) => {
                  if (!column.sortable) return <TableHead key={column.key}>{column.label}</TableHead>;
                  return sortHeader(column.key, column.label);
                })}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => {
                const isSelected = selected.has(row.id);
                return (
                  <TableRow key={row.id} data-state={isSelected ? "selected" : undefined} data-invoice-id={row.id}>
                    <TableCell>
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={(checked) => toggleRow(row.id, checked === true)}
                        aria-label={`Seleccionar ${row.invoice}`}
                      />
                    </TableCell>
                    {visibleColumns.invoice && <TableCell className="font-mono text-xs">{row.invoice}</TableCell>}
                    {visibleColumns.customer && <TableCell>{row.customer}</TableCell>}
                    {visibleColumns.status && (
                      <TableCell>
                        <Badge variant={STATUS_BADGE[row.status]}>{STATUS_LABELS[row.status]}</Badge>
                      </TableCell>
                    )}
                    {visibleColumns.amount && <TableCell className="tabular-nums">{currency.format(row.amount)}</TableCell>}
                    {visibleColumns.issuedAt && <TableCell className="tabular-nums">{row.issuedAt}</TableCell>}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </DataState>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Pagination label="Paginación de facturas" className="mx-0 w-auto">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href={`#pagina-${Math.max(1, page)}`}
                aria-disabled={page === 0 || undefined}
                className={page === 0 ? "pointer-events-none opacity-50" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  if (page > 0) setPage(page - 1);
                }}
              />
            </PaginationItem>
            {Array.from({ length: pageCount }, (_, index) => (
              <PaginationItem key={index}>
                <PaginationLink
                  href={`#pagina-${index + 1}`}
                  isActive={index === page}
                  onClick={(event) => {
                    event.preventDefault();
                    setPage(index);
                  }}
                >
                  {index + 1}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href={`#pagina-${Math.min(pageCount, page + 2)}`}
                aria-disabled={page >= pageCount - 1 || undefined}
                className={page >= pageCount - 1 ? "pointer-events-none opacity-50" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  if (page < pageCount - 1) setPage(page + 1);
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>

        <div role="group" aria-label="Estado de la demo" className="flex flex-wrap gap-2">
          {(
            [
              ["success", "Éxito"],
              ["pending", "Cargando"],
              ["error", "Error"],
            ] as const
          ).map(([value, label]) => (
            <Button
              key={value}
              type="button"
              size="sm"
              variant={demoStatus === value ? "default" : "outline"}
              aria-pressed={demoStatus === value}
              onClick={() => setDemoStatus(value)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
